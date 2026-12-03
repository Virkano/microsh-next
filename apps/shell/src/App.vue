<script setup lang="ts">
import { computed } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { PlatformLayout } from '@microsh/layout'
import { ArtConfigProvider } from '@microsh/ui'
import { matchesRoute } from '@microsh/access'
import { currentAccess, currentSession, logout } from './session'

const route = useRoute()
const router = useRouter()
const isLogin = computed(() => route.name === 'login')
const pageTitle = computed(() => currentAccess.value.routes.find(item => matchesRoute(item.path, route.path))?.title || (route.name === 'forbidden' ? '访问受限' : '页面'))
const selectedMenuPath = computed(() => {
  const active = currentAccess.value.routes.find(item => matchesRoute(item.path, route.path))
  return active?.menu ? active.path : currentAccess.value.routes.find(item => item.appName === active?.appName && item.menu)?.path || route.path
})

async function signOut() {
  try {
    await logout()
  } finally {
    await router.replace('/login')
  }
}
</script>

<template>
  <ArtConfigProvider>
  <RouterView v-if="isLogin" />
  <PlatformLayout
    v-else
    :menus="currentAccess.menus"
    :current-path="selectedMenuPath"
    :route-path="route.path"
    :page-title="pageTitle"
    :user-name="currentSession?.displayName || ''"
    @navigate="path => router.push(path)"
    @logout="signOut"
  >
    <RouterView />
  </PlatformLayout>
  </ArtConfigProvider>
</template>
