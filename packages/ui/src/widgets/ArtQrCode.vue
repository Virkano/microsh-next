<script setup lang="ts">
import QrcodeVue from 'qrcode.vue'
import type { Level, RenderAs } from 'qrcode.vue'

withDefaults(
  defineProps<{
    value: string
    size?: number
    level?: Level
    renderAs?: RenderAs
    foreground?: string
    background?: string
  }>(),
  { size: 160, level: 'H', renderAs: 'svg', foreground: '#111827', background: '#fff' }
)
</script>

<template>
  <div class="art-qr-code">
    <QrcodeVue
      :value="value"
      :size="size"
      :level="level"
      :render-as="renderAs"
      :foreground="foreground"
      :background="background"
    />
  </div>
</template>
