<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { PlatformLayout } from '@microsh/layout'
import { ArtConfigProvider } from '@microsh/ui'
import { matchesRoute } from '@microsh/core'
import { defaultPlatformConfig } from '@microsh/core'
import { currentAccess, currentSession, logout } from './session'
import { useSettingsStore } from './stores/platform'
import { createNamespacedStorage, isNewerVersion } from '@microsh/core'
import { currentRelease } from './release-notes'

const route = useRoute()
const router = useRouter()
const { settings } = storeToRefs(useSettingsStore())
const isLogin = computed(() => route.name === 'login')
const releaseStorage = createNamespacedStorage('microsh-release')
const seenRelease = ref('0.0.0')
const releaseNoticeCount = computed(() =>
  isNewerVersion(currentRelease, seenRelease.value) ? 1 : 0
)
function refreshReleaseNotice() {
  const userId = currentSession.value?.userId
  seenRelease.value = userId ? releaseStorage.get(`seen:${userId}`, '0.0.0') : currentRelease
}
onMounted(() => window.addEventListener('microsh:release-read', refreshReleaseNotice))
onUnmounted(() => window.removeEventListener('microsh:release-read', refreshReleaseNotice))
watch(() => currentSession.value?.userId, refreshReleaseNotice, { immediate: true })
const pageTitle = computed(
  () =>
    currentAccess.value.routes.find((item) => matchesRoute(item.path, route.path))?.title ||
    String(route.meta.title || '页面')
)
const selectedMenuPath = computed(() => {
  const active = currentAccess.value.routes.find((item) => matchesRoute(item.path, route.path))
  return active?.menu
    ? active.path
    : currentAccess.value.routes.find((item) => item.appName === active?.appName && item.menu)
        ?.path || route.path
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
      :notification-count="releaseNoticeCount"
      :release-notes-path="defaultPlatformConfig.navigation.releaseNotesPath"
      :settings="settings"
      @navigate="(path) => router.push(path)"
      @logout="signOut"
    >
      <RouterView />
    </PlatformLayout>
  </ArtConfigProvider>
</template>
