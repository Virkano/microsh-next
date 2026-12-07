<script setup lang="ts">
import { ref } from 'vue'
import { ArtSortableList } from '@microsh/ui'
import DemoPage from '../../../components/DemoPage.vue'

const items = ref<Record<string, unknown>[]>([
  { id: 1, name: '需求评审', owner: '产品组' },
  { id: 2, name: '界面设计', owner: '设计组' },
  { id: 3, name: '功能开发', owner: '研发组' },
  { id: 4, name: '上线验收', owner: '测试组' }
])
</script>
<template>
  <DemoPage
    title="拖拽排序"
    description="拖动行改变顺序，也可以通过上下按钮操作；新顺序通过 v-model 和 reorder 事件交给业务保存。"
    import-name="ArtSortableList"
    code="<ArtSortableList v-model='items' id-key='id' @reorder='saveOrder'>\n  <template #default='{ item }'>{{ item.name }}</template>\n</ArtSortableList>"
  >
    <div class="demo-grid">
      <div class="demo-panel">
        <h3>任务顺序</h3>
        <ArtSortableList v-model="items">
          <template #default="{ item, index }">
            <strong>{{ index + 1 }}. {{ item.name }}</strong>
            <span class="demo-muted" style="margin-left: 10px">{{ item.owner }}</span>
          </template>
        </ArtSortableList>
      </div>
      <div class="demo-panel">
        <h3>当前数据</h3>
        <pre>{{
          JSON.stringify(
            items.map(({ id, name }) => ({ id, name })),
            null,
            2
          )
        }}</pre>
      </div>
    </div>
  </DemoPage>
</template>
