<script setup lang="ts">
import { ref } from 'vue'
import { ArtSearchBar, type ArtSearchItem } from '@microsh/ui'
import DemoPage from '../../../components/DemoPage.vue'
const query = ref<Record<string, unknown>>({})
const result = ref<Record<string, unknown>>({})
const items: ArtSearchItem[] = [
  { key: 'name', label: '姓名' },
  {
    key: 'department',
    label: '部门',
    type: 'select',
    options: [
      { label: '研发部', value: '研发部' },
      { label: '设计部', value: '设计部' }
    ]
  },
  { key: 'date', label: '入职日期', type: 'daterange' },
  { key: 'enabled', label: '启用', type: 'switch' }
]
</script>
<template>
  <DemoPage
    title="搜索表单"
    description="字段配置、展开收起、查询参数清洗和一键重置。"
    code="<ArtSearchBar v-model='query' :items='items' @search='fetchList' />"
    ><ArtSearchBar
      v-model="query"
      :items="items"
      :span="8"
      :collapsed-count="2"
      @search="result = $event"
      @reset="result = {}"
    />
    <div class="demo-panel" style="margin-top: 18px">
      <h3>查询参数</h3>
      <pre>{{ JSON.stringify(result, null, 2) }}</pre>
    </div></DemoPage
  >
</template>
