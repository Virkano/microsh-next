<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArtTable, ArtTreePanel } from '@microsh/ui'
import { employees, employeeColumns } from '@/examples/demo-data'
import DemoPage from '@/components/DemoPage.vue'
const department = ref('')
const tree = [
  {
    id: 1,
    label: '全部部门',
    children: [
      { id: 2, label: '研发部' },
      { id: 3, label: '设计部' },
      { id: 4, label: '运营部' }
    ]
  }
]
const rows = computed(
  () =>
    employees.filter((row) => !department.value || row.department === department.value) as Record<
      string,
      unknown
    >[]
)
</script>
<template>
  <DemoPage
    title="左右布局表格"
    description="左侧树筛选右侧列表，适合部门、分类与组织数据。"
    code="<ArtTreePanel :data='tree' @select='department = $event.label' />\n<ArtTable :data='rows' :columns='columns' />"
  >
    <div class="demo-split">
      <ArtTreePanel
        title="部门"
        :data="tree"
        :selected-label="department"
        @select="department = $event.label === '全部部门' ? '' : String($event.label)"
        @clear="department = ''"
      />
      <ArtTable :data="rows" :columns="employeeColumns" />
    </div>
  </DemoPage>
</template>
