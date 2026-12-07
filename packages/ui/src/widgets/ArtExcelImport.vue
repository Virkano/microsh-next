<script setup lang="ts">
import { ref } from 'vue'
import { ElButton } from 'element-plus'

/** 仅解析第一个工作表，字段名取第一行；文件大小由调用方约束。 */
const emit = defineEmits<{
  success: [rows: Record<string, unknown>[]]
  error: [error: Error]
}>()
const busy = ref(false)
const input = ref<HTMLInputElement | null>(null)
async function load(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  busy.value = true
  try {
    const XLSX = await import('xlsx')
    const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' })
    const firstSheet = workbook.SheetNames[0]
    const sheet = firstSheet ? workbook.Sheets[firstSheet] : undefined
    emit('success', sheet ? XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet) : [])
  } catch (error) {
    emit('error', error instanceof Error ? error : new Error(String(error)))
  } finally {
    busy.value = false
    if (input.value) input.value.value = ''
  }
}
</script>
<template>
  <span
    ><input ref="input" hidden type="file" accept=".xlsx,.xls" @change="load" /><ElButton
      :loading="busy"
      @click="input?.click()"
      ><slot>导入 Excel</slot></ElButton
    ></span
  >
</template>
