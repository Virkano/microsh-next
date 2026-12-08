<script setup lang="ts">
import { computed, inject, ref, type InjectionKey } from 'vue'
import { RouterLink } from 'vue-router'
import { hostBridgeKey, type HostBridge } from '@microsh/core'
import { ArtIcon, ElInput } from '@microsh/ui'
import DemoPage from '@/components/DemoPage.vue'

const bridge = inject(hostBridgeKey as InjectionKey<HostBridge>)!
const keyword = ref('')
interface Entry {
  name: string
  description: string
  usage: string
  path: string
  pkg?: string
}
interface Section {
  title: string
  entries: Entry[]
}
/** 公共包导出的组件清单；示例页仍各自维护真实交互与代码。 */
const sections: Section[] = [
  {
    title: '基础界面',
    entries: [
      { name: 'ArtPageCard', description: '页面内容卡片', usage: '<ArtPageCard title="用户列表">内容</ArtPageCard>', path: '/examples/advanced-table' },
      { name: 'ArtStatCard', description: '指标统计卡片', usage: '<ArtStatCard title="用户数" :value="42" />', path: '/overview' },
      { name: 'ArtIcon', description: '统一图标显示', usage: '<ArtIcon name="ri:search-line" />', path: '/components/icons' },
      { name: 'ArtIconPicker', description: '图标选择器', usage: '<ArtIconPicker v-model="icon" />', path: '/components/icons' },
      { name: 'ArtIconButton', description: '带文字提示的图标按钮', usage: '<ArtIconButton icon="ri:refresh-line" label="刷新" @click="reload" />', path: '/examples/advanced-table' },
      { name: 'ArtButtonTable', description: '表格行操作按钮', usage: '<ArtButtonTable type="edit" @click="edit(row)" />', path: '/examples/advanced-table' },
      { name: 'ArtButtonMore', description: '表格行更多操作菜单', usage: '<ArtButtonMore :actions="actions" @select="handleAction" />', path: '/examples/advanced-table' },
      { name: 'ArtConfigProvider', description: '主子应用主题上下文', usage: '<ArtConfigProvider><App /></ArtConfigProvider>', path: '/overview' }
    ]
  },
  {
    title: '数据与表单',
    entries: [
      { name: 'ArtSearchBar', description: '配置式搜索与展开收起', usage: '<ArtSearchBar v-model="query" :items="items" @search="load" />', path: '/examples/search-form' },
      { name: 'ArtTable', description: '表格、插槽与分页', usage: '<ArtTable :data="rows" :columns="columns" :pagination="pagination" />', path: '/examples/basic-table' },
      { name: 'ArtTableHeader', description: '列设置、密度、刷新和搜索开关', usage: '<ArtTableHeader v-model:columns="columns" @refresh="load" />', path: '/examples/advanced-table' },
      { name: 'ArtTreePanel', description: '树形列表与选中节点', usage: '<ArtTreePanel title="部门" :data="tree" @select="selectNode" />', path: '/examples/split-table' },
      { name: 'ArtDictSelect', description: '字典值下拉选择', usage: '<ArtDictSelect v-model="status" :options="dictOptions" />', path: '/components/dictionary' },
      { name: 'ArtDictTag', description: '字典值状态标签', usage: '<ArtDictTag :value="status" :options="dictOptions" />', path: '/components/dictionary' }
    ]
  },
  {
    title: '交互与展示',
    entries: [
      { name: 'ArtCountTo', description: '数字滚动', usage: '<ArtCountTo :target="1280" />', path: '/components/count' },
      { name: 'ArtTextScroll', description: '文字滚动', usage: '<ArtTextScroll text="系统通知" />', path: '/components/text-scroll' },
      { name: 'ArtWatermark', description: '内容水印', usage: '<ArtWatermark content="内部资料">内容</ArtWatermark>', path: '/components/watermark' },
      { name: 'ArtQrCode', description: '二维码', usage: '<ArtQrCode value="https://example.com" />', path: '/components/qrcode' },
      { name: 'ArtProgressCard', description: '进度卡片', usage: '<ArtProgressCard title="完成率" :percentage="68" />', path: '/components/progress' },
      { name: 'ArtDragVerify', description: '可键盘操作的拖拽验证', usage: '<ArtDragVerify v-model="verified" />', path: '/components/verify' },
      { name: 'ArtContextMenu', description: '自定义右键菜单', usage: '<ArtContextMenu :items="actions" @select="select" />', path: '/components/context-menu' },
      { name: 'ArtChangelog', description: '应用更新日志', usage: '<ArtChangelog :entries="releaseNotes" />', path: '/components/changelog' },
      { name: 'ArtVideoPlayer', description: '视频播放', usage: '<ArtVideoPlayer :src="videoUrl" />', path: '/components/video' },
      { name: 'ArtBackToTop', description: '返回顶部', usage: '<ArtBackToTop />', path: '/overview' },
      { name: 'ArtImageCrop', description: '图片裁剪', usage: '<ArtImageCrop :src="imageUrl" @crop="saveBlob" />', path: '/components/image-crop' },
      { name: 'ArtCelebration', description: '礼花动画', usage: '<ArtCelebration ref="celebration" />', path: '/components/celebration' },
      { name: 'ArtSortableList', description: '拖拽排序列表', usage: '<ArtSortableList v-model="items" />', path: '/components/drag' }
    ]
  },
  {
    title: '按需引入',
    entries: [
      { name: 'ArtExcelImport', pkg: '@microsh/ui/excel', description: 'Excel 文件导入', usage: '<ArtExcelImport @success="handleRows" />', path: '/components/excel' },
      { name: 'ArtExcelExport', pkg: '@microsh/ui/excel', description: 'Excel 文件导出', usage: '<ArtExcelExport :rows="rows" filename="users" />', path: '/components/excel' },
      { name: 'ArtRichEditor', pkg: '@microsh/ui/editor', description: '富文本编辑器', usage: '<ArtRichEditor v-model="html" />', path: '/components/editor' },
      { name: 'ArtFileViewer', pkg: '@microsh/ui/file-viewer', description: 'PDF、Office 等文件预览', usage: '<ArtFileViewer :file="file" />', path: '/components/file-viewer' },
      { name: 'ArtEChart', pkg: '@microsh/charts', description: '响应式 ECharts 图表', usage: '<ArtEChart :option="option" />', path: '/components/chart' }
    ]
  }
]
const filteredSections = computed(() =>
  sections
    .map((section) => ({
      ...section,
      entries: section.entries.filter((entry) =>
        `${entry.name} ${entry.description} ${entry.usage}`
          .toLowerCase()
          .includes(keyword.value.trim().toLowerCase())
      )
    }))
    .filter((section) => section.entries.length)
)
function allowed(path: string): boolean {
  return bridge.canVisit(`${bridge.routeBase}${path}`)
}
</script>
<template>
  <DemoPage
    title="组件总览"
    description="按包查看公共组件的导入路径、基础写法和可访问的交互示例。"
  >
    <ElInput v-model="keyword" class="component-index__search" clearable placeholder="搜索组件名称或用途" />
    <section v-for="section in filteredSections" :key="section.title" class="component-catalog-section">
      <h3>{{ section.title }} <small>{{ section.entries.length }}</small></h3>
      <div class="component-index">
        <article v-for="entry in section.entries" :key="entry.name" class="component-index__item">
          <div class="component-index__title">
            <ArtIcon name="ri:box-3-line" :size="21" />
            <strong>{{ entry.name }}</strong>
          </div>
          <p>{{ entry.description }}</p>
          <code>import { {{ entry.name }} } from '{{ entry.pkg || '@microsh/ui' }}'</code>
          <pre><code>{{ entry.usage }}</code></pre>
          <RouterLink v-if="allowed(entry.path)" :to="entry.path">查看示例 →</RouterLink>
          <span v-else>当前角色未授权示例</span>
        </article>
      </div>
    </section>
    <p v-if="!filteredSections.length" class="demo-muted">没有匹配的组件。</p>
  </DemoPage>
</template>
