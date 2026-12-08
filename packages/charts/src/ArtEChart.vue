<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { echarts, observeChartResize, type EChartsOption } from './echarts'

const props = withDefaults(
  defineProps<{ option: EChartsOption; height?: string; theme?: string }>(),
  { height: '300px' }
)
const container = ref<HTMLElement | null>(null)
let chart:
  | { setOption(option: EChartsOption, replace?: boolean): void; resize(): void; dispose(): void }
  | undefined
let stopResize = () => {}
let disposed = false

onMounted(() => {
  // 页面路由按需加载 charts 包，这里只负责实例化和清理图表。
  if (!container.value || disposed) return
  chart = echarts.init(container.value, props.theme)
  chart.setOption(props.option)
  stopResize = observeChartResize(chart, container.value)
})
watch(
  () => props.option,
  (option) => chart?.setOption(option, true),
  { deep: true }
)
onBeforeUnmount(() => {
  disposed = true
  stopResize()
  chart?.dispose()
})
</script>

<template>
  <div ref="container" class="art-echart" :style="{ height }" role="img" aria-label="数据图表" />
</template>
