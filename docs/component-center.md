# 子应用组件中心与功能示例

子应用在“组件中心”按公共包分类展示组件、导入路径、最小用法和可操作示例；“功能示例”展示组件组合起来的真实页面。组件在 `packages/ui` 或 `packages/charts` 实现，示例页面在 `apps/workspace/src/views`。子应用本地菜单位于 `apps/workspace/src/local-menu.ts`。

## 包与导入

| 包入口 | 内容 | 典型用法 |
| --- | --- | --- |
| `@microsh/ui` | 页面卡片、统计卡、图标、按钮、搜索、表格、树、字典、轻量 Widgets | `import { ArtSearchBar, ArtTable, ArtDictTag } from '@microsh/ui'` |
| `@microsh/ui/excel` | Excel 导入和导出 | `import { ArtExcelImport, ArtExcelExport } from '@microsh/ui/excel'` |
| `@microsh/ui/editor` | 富文本编辑器 | `import { ArtRichEditor } from '@microsh/ui/editor'`，并加载 `@microsh/ui/editor.css` |
| `@microsh/ui/file-viewer` | PDF、Word 等文件预览 | `import { ArtFileViewer } from '@microsh/ui/file-viewer'` |
| `@microsh/charts` | ECharts 按需注册与图表组件 | `import { ArtEChart } from '@microsh/charts'` |

应用入口加载 `@microsh/ui/element.css` 与 `@microsh/ui/components.css`。样式变量统一在 `packages/ui/src/theme.css`；子应用页面保留自己的布局样式，放在 `apps/workspace/src/style.css`。大体积编辑器、文件预览、Excel 和图表放在各自的文件路由页面中，进入页面时才加载。

## 现有示例

| 类别 | 页面路径 | 内容 |
| --- | --- | --- |
| 基础界面 | `/components/icons` | `ArtIcon`、`ArtIconPicker` |
| 数据组件 | `/components/dictionary` | `ArtDictSelect`、`ArtDictTag` |
| 媒体与文件 | `/components/image-crop`、`/components/video`、`/components/file-viewer`、`/components/excel`、`/components/editor` | 裁剪、播放、预览、导入导出、编辑 |
| 交互展示 | `/components/count`、`/components/text-scroll`、`/components/watermark`、`/components/context-menu`、`/components/qrcode`、`/components/drag`、`/components/celebration` | 各组件的独立交互 |
| 新增展示 | `/components/progress`、`/components/verify`、`/components/changelog`、`/components/chart` | 进度、拖拽验证、更新日志、图表 |
| 组件清单 | `/components/index` | 所有公开组件的导入路径、最小用法、示例链接与搜索 |
| 功能示例 | `/examples/access`、`/examples/tabs`、`/examples/basic-table`、`/examples/advanced-table`、`/examples/form`、`/examples/search-form`、`/examples/split-table`、`/examples/socket` | 权限、标签、搜索表格、表单、树形布局、Socket |

基础页面组件 `ArtPageCard`、`ArtStatCard`、`ArtSearchBar`、`ArtTable`、`ArtTableHeader`、`ArtTreePanel` 和表格按钮在功能示例或概览页组合使用。组件总览给出每个导出组件的最小调用形式；复杂功能请以对应页面的真实状态和事件处理为准。

## 字典组件

`ArtDictSelect` 与 `ArtDictTag` 共用 `ArtDictOption[]`。组件包只渲染数据，不发起请求，也不绑定若依。页面通过自己的 API 客户端加载字典，映射后传入：

```ts
import type { ArtDictOption } from '@microsh/ui'

const options: ArtDictOption[] = response.data
  .filter((item) => item.status === '0')
  .map((item) => ({
    label: item.dictLabel,
    value: String(item.dictValue),
    type: item.dictValue === '0' ? 'success' : 'danger'
  }))
```

```vue
<ArtDictSelect v-model="status" :options="options" />
<ArtDictTag :value="status" :options="options" />
```

主应用现有 `useDictOptions` 负责若依字典 API 的按类型缓存和会话变化失效；子应用接入业务字典时，可以按同样方式从自己的 API 模块加载，再将结果传给组件。不要把 API 地址、token 或缓存放入 UI 包。

## 增加一个组件示例

1. 在 `packages/ui/src/components` 或 `packages/ui/src/widgets` 实现可复用组件，并从 `packages/ui/src/index.ts` 导出。图表类放在 `packages/charts`。组件只接受数据和回调，不引用主应用的 Store 或 API。
2. 在 `apps/workspace/src/views/components/<name>/index.vue` 创建独立页面。使用 `DemoPage` 标注导入路径、可复制用法、可操作区域和必要说明。
3. 在 `apps/workspace/src/local-menu.ts` 增加本地菜单项，并在 `views/components/index/index.vue` 的清单中加入导出组件和示例入口。
4. 在若依菜单表增加 `/workspace/components/<name>` 授权路由，给需要访问的角色勾选。现有演示目录迁移位于 `deploy/sql/microsh_demo_catalog.sql`，增量升级见 `deploy/sql/microsh_component_center.sql`。完成后刷新或重新登录检查权限。
5. 执行 `pnpm --filter @microsh/ui build`、`pnpm --filter @microsh/workspace typecheck`、`pnpm lint`。新组件在浏览器中检查交互、键盘操作和窄屏布局。

页面从 `views` 自动生成路由，`local-menu.ts` 只配置展示，若依菜单表只负责授权。权限演示及排查见 [页面、菜单与按钮权限](button-permissions.md)。文件预览的 Worker 部署说明见 [工具方法与 Widgets 迁移](art-pro-utils-widgets.md)。
