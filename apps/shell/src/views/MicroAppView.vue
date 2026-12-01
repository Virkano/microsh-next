<script setup lang="ts">
import { MicroApp } from '@qiankunjs/vue'
import { useRouter } from 'vue-router'
import type { AppDefinition, HostBridge } from '@microsh/contracts'
import { useManifest } from '../manifest'
import { currentSession } from '../session'

const { definition } = defineProps<{ definition: AppDefinition }>()
const router = useRouter()
const manifest = useManifest()

const bridge: HostBridge = {
  getSession: () => currentSession.value,
  async navigate(path) {
    const url = new URL(path, location.origin)
    const allowed = url.origin === location.origin && manifest.apps.some(app =>
      url.pathname === app.routeBase || url.pathname.startsWith(`${app.routeBase}/`)
    )
    if (!allowed) throw new Error('子应用只能导航到已注册的站内路由')
    await router.push(`${url.pathname}${url.search}${url.hash}`)
  }
}

const appProps = { bridge }
const settings = { sandbox: { styleIsolation: true } }
</script>

<template>
  <div class="micro-stage">
    <div class="micro-stage-meta">
      <span class="micro-stage-label">MICRO APPLICATION</span>
      <span class="micro-stage-name">{{ definition.name }}</span>
    </div>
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
