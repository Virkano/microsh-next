<script setup lang="ts">
import { computed } from 'vue'
import { ElTag } from 'element-plus'
import type { ArtDictOption } from './ArtDictSelect.vue'

const props = defineProps<{
  value?: string | number | null
  options: readonly ArtDictOption[]
  fallback?: string
}>()
const selected = computed(() => props.options.find((option) => option.value === props.value))
</script>

<template>
  <ElTag :type="selected?.type || 'info'" effect="plain">
    {{ selected?.label || fallback || value || '—' }}
  </ElTag>
</template>
