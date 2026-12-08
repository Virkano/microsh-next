<script setup lang="ts">
import { ref } from 'vue'
import { ElButton } from 'element-plus'

const props = withDefaults(
  defineProps<{
    rows: Record<string, unknown>[]
    filename?: string
    sheetName?: string
  }>(),
  { filename: 'microsh-export', sheetName: '数据' }
)
const emit = defineEmits<{
  success: [filename: string]
  error: [error: Error]
}>()
const busy = ref(false)
async function download() {
  busy.value = true
  try {
    const XLSX = await import('xlsx')
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(props.rows), props.sheetName)
    const filename = `${props.filename}.xlsx`
    XLSX.writeFile(workbook, filename)
    emit('success', filename)
  } catch (error) {
    emit('error', error instanceof Error ? error : new Error(String(error)))
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <ElButton type="primary" :loading="busy" :disabled="!rows.length" @click="download">
    <slot>导出 Excel</slot>
  </ElButton>
</template>
