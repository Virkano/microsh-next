<script setup lang="ts">
import { onMounted } from 'vue'

const props = defineProps<{ error: unknown }>()
const emit = defineEmits<{ failed: [error: Error] }>()

// qiankun 的错误插槽负责捕获错误；实际异常页统一由主路由展示。
onMounted(() => {
  emit('failed', props.error instanceof Error ? props.error : new Error(String(props.error)))
})
</script>

<template>
  <div class="micro-feedback" role="status">正在打开错误页面…</div>
</template>
