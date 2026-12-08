/** art-pro 的 ECharts 注册清单独立成子路径，只有使用图表的应用会加载它。 */
import * as echarts from 'echarts/core'
import {
  BarChart,
  CandlestickChart,
  LineChart,
  MapChart,
  PieChart,
  RadarChart,
  ScatterChart
} from 'echarts/charts'
import {
  BrushComponent,
  DataZoomComponent,
  GeoComponent,
  GridComponent,
  LegendComponent,
  MarkLineComponent,
  MarkPointComponent,
  TitleComponent,
  ToolboxComponent,
  TooltipComponent,
  VisualMapComponent
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([
  BarChart,
  CandlestickChart,
  LineChart,
  MapChart,
  PieChart,
  RadarChart,
  ScatterChart,
  BrushComponent,
  DataZoomComponent,
  GeoComponent,
  GridComponent,
  LegendComponent,
  MarkLineComponent,
  MarkPointComponent,
  TitleComponent,
  ToolboxComponent,
  TooltipComponent,
  VisualMapComponent,
  CanvasRenderer
])

export { echarts }
export const graphic = echarts.graphic
export type { EChartsOption, BarSeriesOption } from 'echarts'

/** 绑定容器尺寸变化，调用者在页面卸载时执行返回的清理函数。 */
export function observeChartResize(chart: { resize(): void }, element: HTMLElement): () => void {
  if (typeof ResizeObserver === 'undefined') {
    const resize = () => chart.resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }
  const observer = new ResizeObserver(() => chart.resize())
  observer.observe(element)
  return () => observer.disconnect()
}
