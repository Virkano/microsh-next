import type { ReleaseNote } from '@microsh/ui'

// 主应用的发布记录由项目维护；组件包只负责展示，不内置 art-pro 的历史数据。
export const releaseNotes: readonly ReleaseNote[] = [
  {
    version: '0.1.0',
    date: '2026-12-04',
    title: 'Microsh 微前端开发预览',
    detail: [
      '主应用接入若依 Cloud 的会话、角色菜单与管理页面。',
      '子应用根据自身 views 目录生成路由，由主应用传递若依授权结果。',
      '统一主题变量、UnoCSS、公共组件与 Stylelint 配置。',
      '异常页集中在主应用，子应用通过桥接接口展示 403、404、500。',
      '新增可复用工具方法、组件展示页和项目更新日志。'
    ],
    remark: '这是开发预览记录；正式发布时在此文件添加新版本，并同步 npm 包版本。'
  }
]

export const currentRelease = releaseNotes[0]!.version
