<script setup lang="ts">
import { ref, watch } from 'vue'
import { Icon } from '@iconify/vue'
import { ensureRemixIcons, loadRemixIcon } from '../icons/register'

defineOptions({ name: 'ArtIcon', inheritAttrs: false })
const props = defineProps<{ name?: string; size?: number | string }>()
const revision = ref(0)
ensureRemixIcons()
watch(
  () => props.name,
  (name) => {
    const pending = loadRemixIcon(name)
    if (pending)
      void pending
        .then(() => {
          revision.value += 1
        })
        .catch(() => {})
  },
  { immediate: true }
)
</script>

<template>
  <Icon
    :key="revision"
    :icon="name || 'ri:menu-line'"
    :width="size || '1em'"
    :height="size || '1em'"
    class="art-icon"
    v-bind="$attrs"
  />
</template>
