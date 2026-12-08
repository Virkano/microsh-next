<script setup lang="ts">
import { ElWatermark } from 'element-plus'

withDefaults(
  defineProps<{
    content: string
    visible?: boolean
    rotate?: number
    fontSize?: number
    color?: string
    gap?: [number, number]
  }>(),
  {
    visible: true,
    rotate: -22,
    fontSize: 16,
    color: 'rgba(128, 128, 128, 0.2)',
    gap: () => [100, 100]
  }
)
</script>

<template>
  <ElWatermark
    :content="visible ? content : ''"
    :rotate="rotate"
    :font="{ fontSize, color }"
    :gap="gap"
    class="art-watermark"
  >
    <slot />
  </ElWatermark>
</template>
