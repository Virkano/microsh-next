<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { useManifest } from './manifest'
import { currentSession, logout } from './session'

const route = useRoute()
const router = useRouter()
const manifest = useManifest()
const isLogin = computed(() => route.name === 'login')

async function signOut() {
  try {
    await logout()
    await router.replace('/login')
  } catch (error) {
    console.error('退出失败', error)
  }
}
</script>

<template>
  <RouterView v-if="isLogin" />
  <div v-else class="shell">
    <aside class="shell-sidebar">
      <RouterLink class="shell-brand" to="/">
        <span class="shell-brand-mark">M<span>.</span></span>
        <span class="shell-brand-copy">
          <strong>MICROSH</strong>
          <small>APPLICATION PLATFORM</small>
        </span>
      </RouterLink>

      <div class="shell-nav-label">应用目录 <span>{{ String(manifest.apps.length).padStart(2, '0') }} / {{ String(manifest.apps.length).padStart(2, '0') }}</span></div>
      <nav class="shell-nav" aria-label="主导航">
        <RouterLink
          v-for="(app, index) in manifest.apps"
          :key="app.name"
          :to="app.routeBase"
          class="shell-nav-link"
          :class="{ active: route.path === app.routeBase || route.path.startsWith(`${app.routeBase}/`) }"
        >
          <span class="shell-nav-index">{{ String(index + 1).padStart(2, '0') }}</span>
          <span>{{ app.title }}</span>
          <span class="shell-nav-arrow">↗</span>
        </RouterLink>
      </nav>

      <div class="shell-sidebar-bottom">
        <span class="shell-status-dot"></span>
        <span>系统在线</span>
        <span class="shell-version">v0.1.0</span>
      </div>
    </aside>

    <div class="shell-main">
      <header class="shell-topbar">
        <div class="shell-breadcrumb">
          <span>平台</span><span class="shell-breadcrumb-separator">/</span>
          <strong>{{ manifest.apps.find(app => route.path.startsWith(app.routeBase))?.title || '页面' }}</strong>
        </div>
        <div class="shell-user">
          <span class="shell-user-name">{{ currentSession?.displayName }}</span>
          <span class="shell-avatar">{{ currentSession?.displayName?.slice(0, 1).toUpperCase() }}</span>
          <button type="button" class="shell-logout" @click="signOut">退出</button>
        </div>
      </header>
      <main class="shell-content">
        <RouterView />
      </main>
    </div>
  </div>
</template>
