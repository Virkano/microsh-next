<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  ArtSearchBar,
  ArtTable,
  ArtTableHeader,
  ElTag,
  type ArtTableColumn,
  type ArtTableOptions
} from '@microsh/ui'
import { employees, employeeColumns } from '@/examples/demo-data'
import DemoPage from '@/components/DemoPage.vue'
const query = ref<Record<string, unknown>>({})
const filters = ref<Record<string, unknown>>({})
const showSearch = ref(true)
const page = ref(1)
const size = ref(5)
const columns = ref<ArtTableColumn[]>([{ type: 'selection', width: 46 }, ...employeeColumns])
const options = ref<ArtTableOptions>({
  size: 'default',
  stripe: true,
  border: false,
  headerBackground: true
})
const selected = ref(0)
const filtered = computed(() =>
  employees.filter(
    (row) =>
      (!filters.value.name || row.name.includes(String(filters.value.name))) &&
      (!filters.value.department || row.department === filters.value.department)
  )
)
const rows = computed(
  () =>
    filtered.value.slice((page.value - 1) * size.value, page.value * size.value) as Record<
      string,
      unknown
    >[]
)
function search(value: Record<string, unknown>) {
  filters.value = value
  page.value = 1
}
function reset() {
  filters.value = {}
  page.value = 1
}
function changeSize(value: number) {
  size.value = value
  page.value = 1
}
</script>
<template>
  <DemoPage
    title="高级表格"
    description="搜索、列配置、密度、外观、多选和分页组合使用。"
    code="<ArtSearchBar v-model='query' :items='fields' />\n<ArtTableHeader v-model:columns='columns' v-model:options='options' />\n<ArtTable :data='rows' :columns='columns' :options='options' />"
  >
    <ArtSearchBar
      v-show="showSearch"
      v-model="query"
      :items="[
        { key: 'name', label: '姓名', type: 'input' },
        {
          key: 'department',
          label: '部门',
          type: 'select',
          options: [
            { label: '研发部', value: '研发部' },
            { label: '设计部', value: '设计部' },
            { label: '运营部', value: '运营部' }
          ]
        }
      ]"
      :show-expand="false"
      @search="search"
      @reset="reset"
    />
    <div class="art-table-card demo-table-wrap">
      <ArtTableHeader
        v-model:columns="columns"
        v-model:options="options"
        v-model:show-search-bar="showSearch"
        storage-key="workspace-advanced-example"
        @refresh="page = 1"
      >
        <template #left>
          <ElTag effect="plain">已选 {{ selected }} 行</ElTag>
        </template>
      </ArtTableHeader>
      <ArtTable
        :data="rows"
        :columns="columns"
        :options="options"
        :pagination="{ current: page, size, total: filtered.length }"
        @selection-change="selected = $event.length"
        @pagination:current-change="page = $event"
        @pagination:size-change="changeSize"
      />
    </div>
  </DemoPage>
</template>
