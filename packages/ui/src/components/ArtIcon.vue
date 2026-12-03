<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { ensureRemixIcons } from '../icons/register'

defineOptions({ name: 'ArtIcon', inheritAttrs: false })
defineProps<{ name?: string; size?: number | string }>()
ensureRemixIcons()

</script>

<template>
  <Icon :icon="name || 'ri:menu-line'" :width="size || '1em'" :height="size || '1em'" class="art-icon" v-bind="$attrs" />
</template>
