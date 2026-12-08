/** 子应用菜单只保存展示信息；页面由 views 自动发现，访问权由主应用桥接判定。 */
export interface LocalMenuItem {
  path: string
  title: string
  icon: string
  badge?: string
}
export interface LocalMenuGroup {
  key: string
  title: string
  icon: string
  children: LocalMenuItem[]
}

export const localMenu: LocalMenuGroup[] = [
  {
    key: 'components',
    title: '组件中心',
    icon: 'ri:apps-2-add-line',
    children: [
      { path: '/components/icons', title: '图标', icon: 'ri:palette-line' },
      {
        path: '/components/image-crop',
        title: '图像裁剪',
        icon: 'ri:screenshot-line'
      },
      {
        path: '/components/excel',
        title: 'Excel 导入导出',
        icon: 'ri:download-2-line'
      },
      {
        path: '/components/video',
        title: '视频播放器',
        icon: 'ri:vidicon-line'
      },
      {
        path: '/components/file-viewer',
        title: '文件预览',
        icon: 'ri:file-search-line'
      },
      { path: '/components/count', title: '数字滚动', icon: 'ri:font-size-2' },
      {
        path: '/components/editor',
        title: '富文本编辑器',
        icon: 'ri:t-box-line'
      },
      {
        path: '/components/watermark',
        title: '水印',
        icon: 'ri:water-flash-line'
      },
      {
        path: '/components/context-menu',
        title: '右键菜单',
        icon: 'ri:menu-2-line'
      },
      { path: '/components/qrcode', title: '二维码', icon: 'ri:qr-code-line' },
      { path: '/components/drag', title: '拖拽', icon: 'ri:drag-move-line' },
      {
        path: '/components/text-scroll',
        title: '文字滚动',
        icon: 'ri:input-method-line'
      },
      {
        path: '/components/celebration',
        title: '礼花',
        icon: 'ri:magic-line',
        badge: 'Hot'
      },
      { path: '/components/dictionary', title: '字典', icon: 'ri:book-2-line' },
      { path: '/components/progress', title: '进度卡片', icon: 'ri:progress-3-line' },
      { path: '/components/verify', title: '拖拽验证', icon: 'ri:shield-check-line' },
      { path: '/components/changelog', title: '更新日志', icon: 'ri:history-line' },
      { path: '/components/chart', title: '图表', icon: 'ri:bar-chart-box-line' },
      { path: '/components/index', title: '组件总览', icon: 'ri:apps-line' }
    ]
  },
  {
    key: 'examples',
    title: '功能示例',
    icon: 'ri:sparkling-line',
    children: [
      {
        path: '/examples/access',
        title: '前端权限',
        icon: 'ri:fingerprint-line'
      },
      { path: '/examples/tabs', title: '标签页', icon: 'ri:price-tag-line' },
      {
        path: '/examples/basic-table',
        title: '基础表格',
        icon: 'ri:layout-grid-line'
      },
      {
        path: '/examples/advanced-table',
        title: '高级表格',
        icon: 'ri:table-3'
      },
      { path: '/examples/form', title: '表单', icon: 'ri:file-edit-line' },
      {
        path: '/examples/search-form',
        title: '搜索表单',
        icon: 'ri:search-line'
      },
      {
        path: '/examples/split-table',
        title: '左右布局表格',
        icon: 'ri:layout-left-2-line'
      },
      { path: '/examples/socket', title: 'Socket 连接', icon: 'ri:link-m' }
    ]
  }
]
