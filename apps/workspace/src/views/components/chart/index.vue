<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArtEChart } from '@microsh/charts'
import { ElButton } from '@microsh/ui'
import DemoPage from '@/components/DemoPage.vue'

const weekly = ref([12, 18, 15, 23, 20, 28, 24])
const option = computed(() => ({
  tooltip: { trigger: 'axis' as const },
  grid: { left: 35, right: 18, top: 20, bottom: 30 },
  xAxis: { type: 'category' as const, data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'] },
  yAxis: { type: 'value' as const },
  series: [{ type: 'line' as const, smooth: true, data: weekly.value, areaStyle: {} }]
}))
function refresh() {
  weekly.value = weekly.value.map((value) => Math.max(2, value + Math.round((Math.random() - 0.5) * 12)))
}
</script>

<template>
  <DemoPage
    title="图表"
    description="图表包按页面懒加载，容器变化时自动调整尺寸，卸载时释放 ECharts 实例。"
    import-name="ArtEChart"
    import-from="@microsh/charts"
    code="import { ArtEChart } from '@microsh/charts'&#10;<ArtEChart :option='option' height='320px' />"
  >
    <div class="demo-row"><ElButton type="primary" @click="refresh">刷新数据</ElButton></div>
    <ArtEChart :option="option" height="320px" />
  </DemoPage>
</template>
