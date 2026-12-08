# art-pro 工具方法与 Widgets 迁移

参考仓库：[Virkano/art-pro](https://github.com/Virkano/art-pro)，核对版本 `7500d1d2f331f8e7919676dff263f3b504447831`。本项目保留可复用能力，重新实现类型、接口和样式，让包能被任意 Vue 3 子应用引用。

## 包边界

| 包 | 来源与现有能力 | 子应用用法 |
| --- | --- | --- |
| `@microsh/core` | 表单校验、响应式列、树处理、颜色与主题色阶、分页与缓存、防抖、HTTP 错误、导航、命名空间和版本化存储、版本比较 | `import { validatePhone, normalizePageResult } from '@microsh/core'` |
| `@microsh/core/browser` | 实例级事件总线、浏览器错误监听、WebSocket、Loading 和主题切换过渡 | `import { createEventBus } from '@microsh/core/browser'` |
| `@microsh/charts` | ECharts 按需注册、尺寸监听和 `ArtEChart` 图表组件 | `import { ArtEChart, graphic } from '@microsh/charts'` |
| `@microsh/ui` | 数字滚动、文字滚动、水印、右键菜单、二维码、拖拽排序、视频、裁剪、礼花，以及树面板、进度卡片、返回顶部、更新日志 | `import { ArtSortableList, ArtQrCode, ArtTreePanel } from '@microsh/ui'` |
| `@microsh/layout` | 导航、工作标签和头栏的应用层行为 | 由主应用实例化 |
| `apps/shell` | 与当前用户、版本和通知相关的行为 | 在 `src/release-notes.ts` 维护项目真实发布记录 |

上游 `utils/http`、`utils/router`、`utils/navigation`、`utils/sys/error-handle`、`utils/socket` 与原项目的 API、Pinia、单例 Router 紧密耦合。可复用部分已改成可注入或按应用实例创建的接口；实际接口调用、路由跳转和登录态仍由具体应用拥有。上游的 `changeLog.ts` 记录的是 art-pro 自身历史，不作为 Microsh 的版本历史。

### 上游 utils 逐组处理

| 来源 | 已落地的公共能力 | 留在应用中的行为 |
| --- | --- | --- |
| `form/*` | 全部公开校验函数、密码强度与响应式栅格计算进入 `@microsh/core` | 若依业务字段校验规则 |
| `table/*` | 分页响应归一化、缓存、防抖、树数据处理进入 `@microsh/core`；请求状态与列表组件进入 `@microsh/ui` | 具体列表请求和权限 |
| `storage/*`、`sys/upgrade.ts` | 命名空间存储、显式版本迁移、数值版本比较进入 `@microsh/core` | 当前用户的更新日志已读状态由 shell 维护 |
| `http/*` | `HttpError`、`normalizeHttpError` 进入 `@microsh/core` | Axios 实例、token、401 重定向、接口提示文案由应用注入 |
| `navigation/*`、`router.ts` | 外链判断与安全打开、iframe 路径判断、首个可导航路径进入 `@microsh/core`；菜单权限与排序进入 `@microsh/core` | Vue Router 实例与实际跳转由 shell/子应用持有 |
| `ui/*` | 颜色运算与主题色阶进入 utils；菜单图标映射进入 access；图标组件、树面板进入 ui；标签布局进入 layout | art-pro 自身的 Emoji 文案与演示图标清单 |
| `sys/mittBus.ts`、`sys/error-handle.ts`、`socket/*` | 实例级事件总线、可卸载的错误监听、可配置 WebSocket 进入 `@microsh/core/browser` | 错误上报目标、WebSocket URL 由使用应用指定 |
| `constants/*`、`sys/console.ts` | 与 art-pro 仓库、作者、演示站点绑定，不作为 Microsh 通用方法 | 应用自行维护自己的链接和控制台信息 |

## 子应用演示

子应用保留 `/overview` 和 `/detail/:id`，原 `/widgets/*` 混合页已删除。现在从 `views/components/*` 和 `views/examples/*` 自动生成路由；本地菜单在 `apps/workspace/src/local-menu.ts` 设置标题、图标与顺序。

| 路由 | 展示 |
| --- | --- |
| `/components/*` | 每个页面只演示一个组件或一对紧密配套组件，并展示导入方式与代码 |
| `/examples/*` | 权限、标签页、表格、表单、树形布局和 Socket 等多种组合方式 |

主应用不保存子应用路由的页面表。若依菜单 6100–6208 及 6114 只负责授权，目录设为隐藏以免与子应用本地侧栏重复；子应用按主应用返回的角色授权过滤链接。已有数据库首次执行 `deploy/sql/microsh_demo_catalog.sql`；如果此前已执行过该脚本，只需执行增量脚本 `deploy/sql/microsh_file_viewer.sql`。全新环境先执行 Java 项目的 `microsh_workspace.sql` 再执行目录迁移。

## 更新日志维护

主应用固定提供 `/changes`，无需在若依菜单表中重复配置页面。`@microsh/ui` 的 `ArtChangelog` 接收纯数据；`apps/shell/src/release-notes.ts` 维护版本、日期、变更和登录提示。新增版本时把记录置顶，并同步应用与包的实际版本。顶栏通知在当前用户首次打开新版本时显示；进入日志页后按 `userId` 在浏览器存储已读版本，其他用户的状态互不影响。版本比较按数值段处理，例如 `2.10.0` 高于 `2.9.0`。

## 按需组件

图片裁剪和礼花由 `@microsh/ui` 提供。Excel 导入导出从 `@microsh/ui/excel` 引入，富文本编辑器从 `@microsh/ui/editor` 引入并加载 `@microsh/ui/editor.css`。文件预览从 `@microsh/ui/file-viewer` 引入，只装配 PDF、Word、表格、演示文稿、OFD 五类渲染器，覆盖示例页接受的 PDF、DOC/DOCX、XLS/XLSX、PPT/PPTX、OFD、RTF 和 OpenDocument 文件，不引入 preset-office 附带的 iWork、韩文和 WordPerfect 引擎。三个子入口由对应页面引用；当前 Vite 构建仍会把部分 OFD 代码带入子应用入口，后续分包工作见 [打包优化方案](bundle-optimization.md)。文件预览支持 `file: File` 或可直接访问的 `url`；URL 不带扩展名时传入 `name="report.docx"` 告知渲染器文件类型。业务鉴权下载得到的 Blob 应封装为带扩展名的 File；跨域 URL 需由文件服务器配置 CORS。子应用示例页提供可直接点击的 PDF 和 Word 样本。上传与保存由业务应用接入。

文件预览运行时依赖 PDF Worker 等静态资源。`apps/workspace/vite.config.ts` 通过 `@file-viewer/vite-plugin` 在开发与构建时复制资源，`apps/workspace/src/main.ts` 以子应用脚本地址解析自身的 `BASE_URL`，因此子应用跨端口挂在主应用下时仍从子应用部署目录读取 Worker。`ArtFileViewer` 同时为 qiankun 沙箱中的 DOCX 主线程解析补齐 `setImmediate` 调度。插件生成的 `public/vendor/` 与资源清单无需提交。其他子应用复用 `ArtFileViewer` 时，也需配置同一插件和自身的部署基址。
