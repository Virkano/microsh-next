<script setup lang="ts">
import { ArtChangelog, type ReleaseNote } from '@microsh/ui'
import DemoPage from '@/components/DemoPage.vue'

/** 示例记录由应用维护；组件不内置 art-pro 或 Microsh 的发布历史。 */
const entries: ReleaseNote[] = [
  {
    version: '1.2.0',
    date: '2026-12-08',
    title: '组件中心更新',
    detail: ['增加权限检查示例', '补充字典与图表组件使用说明']
  },
  {
    version: '1.1.0',
    date: '2026-12-01',
    title: '基础组件',
    detail: ['统一搜索、列表与表单样式'],
    requireReLogin: true
  }
]
</script>

<template>
  <DemoPage
    title="更新日志"
    description="应用传入版本记录，组件按统一样式呈现；真实发布记录由各应用自行维护。"
    import-name="ArtChangelog"
    code="<ArtChangelog :entries='[{ version: &quot;1.2.0&quot;, date: &quot;2026-12-08&quot;, title: &quot;更新&quot;, detail: [&quot;新增功能&quot;] }]' />"
  >
    <ArtChangelog :entries="entries" />
  </DemoPage>
</template>
