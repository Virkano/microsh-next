<script setup lang="ts">
import { MicroApp } from '@qiankunjs/vue'
import { useRouter } from 'vue-router'
import type { AppDefinition, HostBridge } from '@microsh/contracts'
import { canVisit, hasPermission } from '@microsh/access'
import { useManifest } from '../manifest'
import { currentAccess, currentSession, isDemoMode } from '../session'

const { definition } = defineProps<{ definition: AppDefinition }>()
const router = useRouter()
const manifest = useManifest()

const bridge: HostBridge = {
  routeBase: definition.routeBase,
  getSession: () => currentSession.value,
  getAccess: () => currentAccess.value,
  canVisit: path => isDemoMode || canVisit(currentAccess.value, path),
  hasPermission: permission => hasPermission(currentAccess.value, permission),
  async navigate(path) {
    const url = new URL(path, location.origin)
    const allowed = url.origin === location.origin && manifest.apps.some(app =>
      url.pathname === app.routeBase || url.pathname.startsWith(`${app.routeBase}/`)
    )
    if (!allowed || (!isDemoMode && !canVisit(currentAccess.value, url.pathname))) throw new Error('当前角色无权访问目标路由')
    await router.push(`${url.pathname}${url.search}${url.hash}`)
  }
}

const appProps = { bridge }
// Element Plus defines variables on :root; qiankun CSS @scope would hide them.
// Child styles must use an app-specific root class to avoid cross-app collisions.
const settings = { sandbox: { styleIsolation: false } }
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
        <div v-if="loading" class="micro-feedback" role="status">正在载入 {{ definition.title }}…</div>
      </template>
      <template #error-boundary="{ error }">
        <div class="micro-feedback micro-feedback-error" role="alert">
          <strong>子应用加载失败</strong>
          <span>{{ error.message }}</span>
        </div>
      </template>
    </MicroApp>
  </div>
</template>
