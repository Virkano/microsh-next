<script setup lang="ts">
import { ref } from 'vue'
import { ArtDictSelect, ArtDictTag, type ArtDictOption } from '@microsh/ui'
import DemoPage from '@/components/DemoPage.vue'

const status = ref<string | number>('0')
/** 演示数据；业务项目从字典 API 获取后传给组件，组件包不保存字典副本。 */
const statusOptions: ArtDictOption[] = [
  { label: '正常', value: '0', type: 'success' },
  { label: '停用', value: '1', type: 'danger' }
]
const usage = `import { ArtDictSelect, ArtDictTag, type ArtDictOption } from '@microsh/ui'

// 业务应用从自己的接口加载并映射字典数据
const options: ArtDictOption[] = response.data.map(item => ({
  label: item.dictLabel,
  value: String(item.dictValue),
  type: item.listClass === 'success' ? 'success' : 'info'
}))

<ArtDictSelect v-model="status" :options="options" />
<ArtDictTag :value="status" :options="options" />`
</script>

<template>
  <DemoPage
    title="字典选择与标签"
    description="业务应用负责加载字典数据；公共组件只负责选择、显示和双向绑定。"
    import-name="ArtDictSelect, ArtDictTag"
    :code="usage"
  >
    <div class="demo-grid">
      <div class="demo-panel">
        <h3>选择字典值</h3>
        <ArtDictSelect v-model="status" :options="statusOptions" />
        <p class="demo-muted">当前值：{{ status ?? '未选择' }}</p>
      </div>
      <div class="demo-panel">
        <h3>列表状态展示</h3>
        <ArtDictTag :value="status" :options="statusOptions" />
        <p class="demo-muted">选中值与标签共用一份 options，避免页面各写一套文案。</p>
      </div>
    </div>
    <template #notes>若依接口可由业务应用调用 /system/dict/data/type/{type}；不同后端只需把结果映射为 ArtDictOption[]。</template>
  </DemoPage>
</template>
