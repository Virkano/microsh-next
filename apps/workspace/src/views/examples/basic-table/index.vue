<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArtTable, ElSwitch } from '@microsh/ui'
import { employees, employeeColumns } from '../../../examples/demo-data'
import DemoPage from '../../../components/DemoPage.vue'
const page = ref(1)
const size = ref(5)
const stripe = ref(true)
function changeSize(value: number) {
  size.value = value
  page.value = 1
}
const rows = computed(
  () =>
    employees.slice((page.value - 1) * size.value, page.value * size.value) as Record<
      string,
      unknown
    >[]
)
</script>
<template>
  <DemoPage
    title="基础表格"
    description="数据列、状态插槽、分页和斑马纹配置。"
    code="<ArtTable :data='rows' :columns='columns' :pagination='{ current: page, size, total }' />"
    ><div class="demo-row" style="margin-bottom: 14px">
      <ElSwitch v-model="stripe" /><span class="demo-muted">斑马纹</span>
    </div>
    <ArtTable
      :data="rows"
      :columns="employeeColumns"
      :options="{
        size: 'default',
        stripe,
        border: false,
        headerBackground: false
      }"
      :pagination="{ current: page, size, total: employees.length }"
      @pagination:current-change="page = $event"
      @pagination:size-change="changeSize"
      ><template #status="{ value }"
        ><span :class="value === '在职' ? 'demo-status--ok' : 'demo-status--off'">{{
          value
        }}</span></template
      ></ArtTable
    ></DemoPage
  >
</template>
