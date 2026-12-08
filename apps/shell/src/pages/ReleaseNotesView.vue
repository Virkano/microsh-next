<script setup lang="ts">
import { onMounted } from 'vue'
import { ArtChangelog } from '@microsh/ui'
import { createNamespacedStorage } from '@microsh/core'
import { currentSession } from '@/session'
import { currentRelease, releaseNotes } from '@/release-notes'

onMounted(() => {
  if (currentSession.value?.userId)
    createNamespacedStorage('microsh-release').set(
      `seen:${currentSession.value.userId}`,
      currentRelease
    )
  window.dispatchEvent(new Event('microsh:release-read'))
})
</script>

<template>
  <div class="release-notes-page micro-page">
    <header class="microsh-page-heading">
      <div>
        <span class="microsh-eyebrow">MICROSH / RELEASES</span>
        <h1>更新日志</h1>
        <p>每个版本的功能、修复与升级提示。</p>
      </div>
    </header>
    <ArtChangelog :entries="releaseNotes" />
  </div>
</template>
