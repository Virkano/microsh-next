<script setup lang="ts">
withDefaults(defineProps<{ src: string; poster?: string; autoplay?: boolean; muted?: boolean }>(), {
  autoplay: false,
  muted: false
})
</script>

<template>
  <video
    class="art-video-player"
    :src="src"
    :poster="poster"
    :autoplay="autoplay"
    :muted="muted"
    controls
    playsinline
    preload="metadata"
  >
    当前浏览器不支持视频播放。
  </video>
</template>
