# art-pro 全局配置、指令、Hooks 与核心组件归属

参考 [Virkano/art-pro](https://github.com/Virkano/art-pro) 的 `src/config`、`src/directives`、`src/hooks` 和 `src/components/core`。梳理基准为 `7500d1d2f331f8e7919676dff263f3b504447831`。目标是让主应用与子应用使用同一套可发布包，同时保持每个应用自己的路由、登录态和业务接口。

## 唯一配置入口

`@microsh/core` 持有 `defaultSystemSettings`、配置类型、校验、持久化迁移和界面选项。全局默认值只在这里定义；`@microsh/layout` 渲染设置面板，`@microsh/ui` 读取设计变量，shell 持有当前用户的设置实例。子应用通过公共包与根 CSS 变量获得同样的视觉默认值，不复制主应用 Store。

| art-pro 来源 | 本项目归属 | 处理方式 |
| --- | --- | --- |
| `config/index.ts`、`setting.ts` | `@microsh/core` | 系统名称、菜单、主题、显示、功能、样式、表格、搜索合为 typed schema；复制和重置从同一默认对象生成 |
| `config/modules/headerBar.ts` | config + layout | 快捷入口、搜索、通知等由配置开关控制；实际动作由主应用传入 |
| `config/modules/fastEnter.ts` | config + layout | 只从用户获授权菜单派生快捷入口；不再维护第二份静态路由 |
| `config/modules/component.ts` | config + 各包入口 | 使用可发布包的显式导出；按需加载重组件，不让 shell 扫描组件源码 |
| `config/modules/festival.ts` | config + 可选 UI | 日期和开关留配置；礼花展示仅在启用时加载 |
| `config/assets/images.ts` | layout | 布局预览资产跟随布局包，不写进通用设置数据 |

## 指令和 Hooks

| art-pro 来源 | 本项目归属 | 边界 |
| --- | --- | --- |
| `directives/core/auth.ts`、`roles.ts` | `@microsh/ui` 的可安装指令入口，判断函数来自 `@microsh/core` | 应用显式注入当前 `AccessSnapshot`；指令只控制显示，服务端仍校验权限 |
| `directives/business/ripple.ts`、`highlight.ts` | `@microsh/ui` 的可选指令 | 涟漪和代码展示不依赖 shell；子应用单独注册 |
| `hooks/core/useTable.ts`、`useTableColumns.ts`、`useTableHeight.ts` | `@microsh/ui` | `useArtTable` 管理请求与分页；`ArtTableHeader` 已统一管理列显示、顺序和缓存；`useTableHeight` 计算容器高度，避免复制列状态 |
| `hooks/core/useChart.ts` | `@microsh/charts` | 图表注册、尺寸监听和 `ArtEChart` 都在图表包；只访问页面传入的数据 |
| `hooks/core/useAuth.ts`、`useAppMode.ts` | `@microsh/core` + 应用 | 权限判断纯函数复用；demo/ruoyi 环境由主应用决定 |
| `hooks/core/useTheme.ts`、`useLayoutHeight.ts`、`useHeaderBar.ts`、`useFastEnter.ts` | `@microsh/layout` | 布局计算与主题操作从 config 读取；路由跳转和通知数据由 shell 传入 |
| `hooks/core/useCommon.ts`、`useCeremony.ts` | ui/layout 的可选能力 | 不复制上游刷新全页和全局事件总线的单例设计 |

指令与 Hook 都通过显式 import 或应用级安装函数使用，不自动写入全局组件命名空间。主子应用各自安装，避免 qiankun 下重复注册或共享失效的状态。

## 核心组件

| art-pro `components/core` | 本项目归属 | 当前进度 |
| --- | --- | --- |
| `base`、`widget`、`text-effect`、`others` | `@microsh/ui` | 图标、按钮、计数、滚动文字、水印、右键菜单、返回顶部已有公共实现 |
| `forms`、`tables` | `@microsh/ui` | 搜索栏、表格、工具栏、按钮、拖拽验证已复用；表单和复杂编辑器继续抽独立入口 |
| `cards`、`banners` | `@microsh/ui` | 状态卡与进度卡已实现；其他卡片按真实数据 props 实现 |
| `charts` | `@microsh/charts` | 图表容器与 ECharts 注册按页面加载；专项图表按数据形态扩展 |
| `media` | `@microsh/ui` 的可选入口 | 视频播放器已有；裁剪、Excel、富文本避免进入普通页面首包 |
| `layouts` | `@microsh/layout` | 菜单、头栏、工作标签、设置抽屉、内容容器；内部可再拆成菜单、头栏、设置子组件 |
| `views/exception`、`views/login`、`views/result` | shell 路由页 + 可复用展示组件 | 403/404/500 由主应用唯一承载；子应用通过桥接 API 请求显示 |
| `art-chat-window`、`art-screen-lock` | 可选应用功能 | 需要真实消息或锁屏协议后再做；不作为基础布局默认功能 |

## 本轮落地顺序

1. 扩充 `@microsh/core` 的唯一选项与组件功能开关，设置面板读取这些默认值。
2. 在 `@microsh/ui` 实现可注入权限的指令、涟漪和代码展示指令，以及表格列、高度等可复用 Hook。
3. 主应用把这些能力用于现有布局和管理页；子应用建立指令/Hook 展示页。
4. 菜单 SQL 只描述子应用展示页的路径、排序和角色授权；代码完成后再执行迁移。

## 已落地的调用方式

- 主应用和子应用分别在 `main.ts` 调用 `installUiDirectives(app, getAccess)`。`getAccess` 每次读取当前会话；页面通过 `v-permission`、`v-role`、`v-ripple` 和 `v-highlight` 使用指令。权限指令只影响可见性，若依接口继续校验操作权限。
- 布局包的 `PlatformSettingsDrawer` 从 `PlatformLayout` 拆出，设置项使用 `@microsh/core` 的 `defaultSystemSettings`，恢复默认值使用 `getSystemSettingsDefaults()`。
- 设置抽屉的主题外观、布局导航、功能开关分别位于 `packages/layout/src/settings/`。目前提供浅色/深色/跟随系统、三种菜单风格、主题色、卡片边框或阴影、圆角、四种菜单布局、内容宽度、菜单宽度、三种工作标签样式、页面切换效果，以及菜单、头栏、标签、进度条、色弱模式和水印开关。菜单仍只读取当前角色获授权的同一棵树；设置由 shell Pinia 持有并保存到本地存储。
- 子应用的 `views/components` 与 `views/examples` 分别展示组件和使用方式。页面由自身的 `views` 自动生成路由，`local-menu.ts` 决定展示顺序，若依菜单表提供角色授权。

详细的工具方法与 Widgets 迁移见 [art-pro-utils-widgets.md](art-pro-utils-widgets.md)。
