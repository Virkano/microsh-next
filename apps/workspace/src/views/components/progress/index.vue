<script setup lang="ts">
import { ref } from 'vue'
import { ArtProgressCard, ElButton } from '@microsh/ui'
import DemoPage from '@/components/DemoPage.vue'

const percentage = ref(68)
</script>

<template>
  <DemoPage
    title="进度卡片"
    description="进度值自动限制在 0 到 100，并随数据变化更新动画和无障碍属性。"
    import-name="ArtProgressCard"
    code="<ArtProgressCard title='任务完成率' :percentage='percentage' icon='ri:check-line' />"
  >
    <div class="demo-row">
      <ElButton @click="percentage = Math.max(0, percentage - 10)">减少 10%</ElButton>
      <ElButton type="primary" @click="percentage = Math.min(100, percentage + 10)">增加 10%</ElButton>
    </div>
    <div class="access-route-panel" style="max-width: 400px">
      <ArtProgressCard title="任务完成率" :percentage="percentage" icon="ri:check-line" />
    </div>
  </DemoPage>
</template>
