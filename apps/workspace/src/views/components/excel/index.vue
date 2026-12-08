<script setup lang="ts">
import { ref } from 'vue'
import { ArtTable, ElMessage, type ArtTableColumn } from '@microsh/ui'
import { ArtExcelImport, ArtExcelExport } from '@microsh/ui/excel'
import DemoPage from '@/components/DemoPage.vue'
const rows = ref<Record<string, unknown>[]>([
  { 姓名: '张三', 部门: '研发部', 状态: '在职' },
  { 姓名: '李四', 部门: '运营部', 状态: '在职' }
])
const columns = ref<ArtTableColumn[]>([
  { prop: '姓名', label: '姓名' },
  { prop: '部门', label: '部门' },
  { prop: '状态', label: '状态' }
])
function imported(value: Record<string, unknown>[]) {
  rows.value = value
  columns.value = Object.keys(value[0] || {}).map((prop) => ({
    prop,
    label: prop
  }))
  ElMessage.success(`已导入 ${value.length} 行`)
}
</script>
<template>
  <DemoPage
    title="Excel 导入导出"
    description="按首行表头导入 .xlsx/.xls，并将当前数据导出为 .xlsx。"
    import-name="ArtExcelImport, ArtExcelExport"
    import-from="@microsh/ui/excel"
    code="<ArtExcelImport @success='rows = $event' />\n<ArtExcelExport :rows='rows' filename='users' />"
  >
    <div class="demo-row" style="margin-bottom: 18px">
      <ArtExcelImport @success="imported" @error="ElMessage.error($event.message)" />
      <ArtExcelExport
        :rows="rows"
        filename="microsh-demo"
        @error="ElMessage.error($event.message)"
      />
      <span class="demo-muted">当前 {{ rows.length }} 行</span>
    </div>
    <ArtTable :data="rows" :columns="columns" />
  </DemoPage>
</template>
