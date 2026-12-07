# `@microsh` 包收敛方案

## 现状与结论

当前共有 8 个拟发布包。`contracts`（62 行）、`config`（158 行）、`micro-runtime`（24 行）、`plugins` 中的轻量浏览器方法、`access`（303 行）和 `utils`（374 行）分别维护构建、版本与发布，边界比代码规模更细。主应用直接依赖其中 6 个包，子应用直接依赖 7 个包；根目录的 `build:packages` 需要逐个构建 8 次。

建议发布 **4 个包**。收敛发布单元，不把所有代码编进一个入口；目录和子路径仍按职责组织。

| 目标包 | 合入内容 | 使用方 | 保留独立的理由 |
| --- | --- | --- | --- |
| `@microsh/core` | `contracts`、`config`、`access`、`utils`、`micro-runtime`、`plugins` 中不依赖 ECharts 的事件、错误、WebSocket、加载和主题方法 | 主应用和每个子应用 | 无 UI 样式；集中主子协议、权限规则、默认配置和通用逻辑 |
| `@microsh/ui` | 现有基础组件、表格、搜索、指令、轻量 Widgets 和主题 CSS | 主应用和需要组件的子应用 | Vue/Element Plus 组件及设计变量统一发版 |
| `@microsh/layout` | 现有主应用侧栏、头栏、工作标签和设置抽屉 | 主应用 | 约 2160 行，依赖 UI，子应用一般不需要；布局升级不强迫所有子应用升级 |
| `@microsh/charts` | ECharts 注册、`ArtEChart` 及后续图表组件 | 需要图表的应用 | ECharts 体积大，只由需要图表的应用安装和加载 |

现有 `@microsh/ui` 依赖 `@microsh/plugins`，后者依赖 `echarts`。因此即使普通页面通过动态导入避免下载图表代码，**安装 UI 的项目仍会安装 ECharts**。拆出 `charts` 并移除 UI 对它的依赖，才能把安装边界和页面加载边界都分开。

## 目标依赖方向

```text
@microsh/core
    ↑
@microsh/ui
    ↑
@microsh/layout

@microsh/charts  （仅依赖 Vue 与 ECharts）

主应用：core + ui + layout
普通子应用：core + ui
图表子应用：core + ui + charts
```

`charts` 不依赖 `ui` 或 `core`；图表页可以同时引用这些包。`layout` 可以引用 `ui` 和 `core`，但 `ui` 不引用 `layout`。四个包都不包含主应用的登录态、Pinia Store、若依接口请求或业务页面。

## 导出与目录约定

`core` 的根入口提供常用协议类型、配置、纯工具和权限判断；对 Vue 子应用生命周期与浏览器能力提供显式子路径。若依菜单映射与通用权限判断在源码中分目录，避免未来其他后端被若依数据结构绑定。

```text
packages/core/src/
  contracts/       主子协议、HostBridge、菜单和授权类型
  config/          唯一默认设置、校验与存储迁移
  access/          路由发现、权限判断、菜单转换
  utils/           纯工具函数
  runtime/         Vue 子应用生命周期
  browser/         事件总线、错误、WebSocket 等轻量能力
  index.ts         稳定的常用 API

packages/charts/src/
  echarts.ts        按需注册和类型
  ArtEChart.vue     图表容器与尺寸观察
  index.ts
```

建议对外使用 `@microsh/core`、`@microsh/core/ruoyi`、`@microsh/core/runtime`、`@microsh/core/browser` 和 `@microsh/charts`。core 根入口只放通用 API；若依菜单转换、Vue 生命周期和浏览器服务分别通过子路径导入。同一个协议模块只保留一个实际实现文件；根入口与子路径通过再导出指向它，不能分别复制 `hostBridgeKey` 等运行时值。`@microsh/ui` 保留 `theme.css`、`element.css`、`components.css`，`@microsh/layout` 保留 `style.css`。不要让 UI 根入口再导出 `ArtEChart`，否则图表依赖会重新进入 UI 的安装链。

`vue` 作为 UI、布局和图表包的 peer dependency，由应用安装；库构建时外部化 `vue`。`@microsh/charts` 自己声明 `echarts` 依赖。工作区内继续使用 `workspace:^`，发布后按版本引用，不让独立子项目安装源码工作区。

包数减少的是构建、版本和发布成本，不会自动缩小主应用 JS。体积还要靠按页面分包、明确子路径和避免 UI 入口导入图表等重依赖控制。

## 迁移顺序

1. **先收敛 core**：搬迁源码与现有测试，统一内部相对导入；加入 exports 与类型声明，然后更新主、子应用及 UI、布局包的 import。保持原有路由、菜单权限和设置存储键不变。
2. **再剥离 charts**：将 `ArtEChart` 与 ECharts 注册放入 `@microsh/charts`；图表示例显式依赖它；把事件总线改为从 core 引用；移除 `ui → plugins → echarts` 依赖链。
3. **保留 UI 与 layout 的边界**：仅更新它们指向 core 的导入和构建外部化配置，不迁移布局组件本身。
4. **最后移出旧包**：在两端应用构建和运行验证通过后，更新锁文件、根构建脚本、README 和发布命令，并移出旧包目录。`pnpm-workspace.yaml` 原有的 `packages/*` 通配符无需修改。旧包按项目文档尚未发布，可以直接切换包名；若已有独立仓库引用旧包，则先提供过渡版本。

迁移无需改动若依数据库和菜单 SQL。菜单表仍给出排序与角色授权，主子应用继续各自从 `views` 自动生成页面路由。

## 验收点

- `pnpm build`、`pnpm lint`、迁移至 core/charts 的测试通过；主、子应用的 TypeScript 类型检查通过。
- 主应用登录后的角色菜单、403/404、工作标签和界面设置行为不变；子应用独立运行及 qiankun 挂载都能导航。
- 图表页在独立与嵌入模式下能渲染和更新；UI 包的依赖清单中不含 `echarts`。
- 分别 `pack` 四个包，核查 JS、声明文件、CSS 和 exports 的实际路径；用一个脱离 monorepo 的最小 Vue 项目安装 tarball 验证公开 API。
- 开发服务运行时不要删除正在被 Vite 引用的 `dist`。将包的全量清理构建与开发监视构建分开，避免临时 404/500；这一点与包合并一起处理。

**实施状态（2026-12-04）**：已收敛为四个包，工作区由 13 个项目降为 7 个（含根项目和两个应用）。`pnpm build`、`pnpm lint`、core/charts 的 13 项测试通过；四个 tarball 的公开入口和样式路径已核查，并在独立临时项目中安装、导入成功。图表页在主应用挂载和子应用独立运行时均绘制成功，路由来回切换后正常。旧包目录已移到 `/tmp/microsh-legacy-packages-backup-20261204/` 保存；尚未发布到 npm。
