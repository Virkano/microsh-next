# 前端工程约定

## 模块路径

主应用与子应用各自把 `@/` 映射到本应用的 `src/`，TypeScript 和 Vite 使用一致的解析规则。应用内跨目录引用写成 `@/views/...`、`@/api/...` 或 `@/composables/...`；同一目录下的紧邻文件仍可用 `./`。公共能力通过 `@microsh/core`、`@microsh/ui` 等包的公开入口导入。公共包内部使用相对路径，确保发布到 npm 后不依赖消费者的别名配置。

需要新增包公开入口时，先补 `package.json` 的 `exports`、类型声明和构建入口；不要从应用源码直接导入 `packages/*/src`。`@microsh/ui` 的富文本、Excel、文件预览分别从 `@microsh/ui/editor`、`@microsh/ui/excel`、`@microsh/ui/file-viewer` 导入，页面保持异步加载。

## Pinia 状态边界

主应用在 `apps/shell/src/stores/platform.ts` 创建唯一的 `platformPinia`，并在挂载 Vue 前安装。`shell-session` 保存当前会话和若依授权结果；认证请求仍由 `session.ts` 编排，路由守卫在组件外通过显式的 Pinia 实例访问同一份状态。`shell-settings` 保存界面设置，默认值和存储格式由 `@microsh/core` 管理，布局通过 `settings` prop 使用它。

每个子应用在 qiankun 的 `mount` 中创建自己的 Pinia 实例，卸载时随 Vue 实例销毁。示例 `workspace-access` 保存本子应用使用的授权快照；子应用通过 `HostBridge` 获取会话和权限，不导入主应用 store。页面内部的搜索输入、分页等短暂状态继续用局部 `ref`。公共 `@microsh/ui`、`@microsh/layout` 包不创建全局 Pinia 实例，也不直接读取主应用 store。

Pinia 不负责持久化 token。若依 token 仍由主应用放在当前标签页的 `sessionStorage`；界面设置由 `@microsh/core` 读写 `localStorage`。不要持久化角色菜单和按钮权限，每次恢复会话或登录后重新从若依获取。

## 字典选项

主应用的字典字段在模块里使用 `dictField('status', '状态', 'sys_normal_disable')` 指明字典类型。`useDictOptions` 通过 `/system/dict/data/type/{dictType}` 加载启用的字典项，搜索下拉、编辑表单和列表回显共用结果。相同类型请求会合并，内存缓存五分钟；切换登录账号和维护字典数据后会失效。接口失败时显示错误，不用写死选项替代。菜单类型、外链、缓存、回显样式等不对应后端字典的业务枚举仍用 `field(..., 'select', options)`。

## ESLint 与代码格式

仓库根目录的 `eslint.config.mjs` 对主应用、子应用和公共包统一生效，检查 TypeScript 与 Vue 单文件组件。`views/**/index.vue` 和 `[id].vue` 是文件路由，因此这些页面豁免 Vue 的多词组件文件名规则。`.editorconfig` 统一 UTF-8、LF、两空格和文件末尾换行。文件预览插件复制到 `public/vendor/` 的第三方代码由部署直接提供，不参与 ESLint 和 Stylelint 检查。

`stylelint.config.mjs` 使用 Standard 规则检查 CSS、SCSS 和 Vue 的 `<style>` 块；排除依赖与构建产物，允许 Vue 的 `:deep()`。布局里的折叠与弹层规则需要按交互状态覆盖，因此不启用机械的选择器特异性排序。`scripts/format-styles.mjs` 使用 Prettier 统一样式的换行和缩进；处理 Vue 文件时只改 `<style>` 内容，不改脚本或模板。公共设计变量和组件结构样式的关键注释使用中文，保留 art-pro 源文件的来源标记。

`.prettierrc.json` 统一源码排版，包含 Vue 模板的标签缩进。`pnpm lint` 同时检查 ESLint、Stylelint 和 Prettier；需要整理源码时运行 `pnpm format:write`。格式检查只覆盖应用、公共包、构建脚本与配置源码，不改插件复制的 Worker、字体样式和其他第三方静态资源。

```bash
pnpm lint
pnpm lint:fix
pnpm style:lint
pnpm style:fix
pnpm style:format
pnpm format:check
pnpm format:write
pnpm typecheck
```

`lint` 会完成三项静态检查；`lint:fix` 会修复代码、样式和排版，提交前检查差异。`style:format` 只整理样式，`style:fix` 先修复 Stylelint 规则再整理样式。类型检查独立运行。

## UnoCSS 与样式

主、子应用都在 Vite 中加载仓库根目录的 `uno.config.ts`，入口导入 `virtual:uno.css`。全局视觉样式统一在 `packages/ui/src/theme.css`：它引入 art-pro 原始变量，定义 Microsh 颜色、圆角和页面宽度，集中适配 Element Plus 主题变量，并提供两端共用的基础样式。主、子应用都通过 `@microsh/ui/element.css` 加载它；不要在各应用里重新定义同名主题变量。浅色、深色配色都在这里调整。

`uno.config.ts` 只把 CSS 变量映射为 `brand`、`surface` 等工具类，并定义 `micro-page`、`micro-panel` 等可复用布局快捷类。它不维护第二份色值或圆角。页面可用 `class="micro-page"` 和 `bg-surface text-ink`；公共 UI 组件继续发布自己的 CSS，并引用同一批变量，这样独立安装 UI 包的项目也能正常显示。UnoCSS 不导入额外 reset，以免改变 art-pro/Element Plus 的布局。运行时拼接的类名需要显式枚举或加入 safelist。

修改全局组件外观时编辑 `packages/ui/src/theme.css`；修改用户可调的主题色和圆角默认值时编辑 `packages/core/src/config/index.ts` 的 `defaultSystemSettings`。布局包的 CSS 只保留侧栏、顶栏等结构样式，应用自己的 CSS 只保留页面特有样式。布局运行时仅把用户选中的主题色与圆角写到根节点，Element Plus 明暗色由主题文件计算。

可发布的公共 UI 包应把自己的组件 CSS 构建并导出，不依赖消费方扫描包源码生成 UnoCSS。子应用使用相同的 Uno 配置，避免 qiankun 关闭样式隔离后同名 utility 产生不同含义。

## 环境变量

复制应用目录下的 `.env.example` 为 `.env.local`，本地文件不会提交。`VITE_` 前缀变量会进入浏览器构建产物，不能放密码、token 或私有仓库凭据。

| 应用 | 变量 | 作用 |
| --- | --- | --- |
| 主应用 | `VITE_AUTH_MODE=ruoyi|demo` | 默认 `ruoyi`；`demo` 仅供开发模式使用 |
| 主应用 | `DEV_API_TARGET` | Vite 开发代理的若依网关地址，只在构建配置中读取 |
| 子应用 | `APP_BASE` | 生产静态文件 URL 前缀，须与 `apps.json` 的 `entry` 一致 |
| 子应用 | `VITE_STANDALONE_ROUTE_BASE` | 直访回跳主应用时的路由前缀，须与应用清单的 `routeBase` 一致 |
| 子应用 | `VITE_SHELL_ORIGIN` | 开发时直访子应用要跳转到的主应用地址；生产环境默认同源 |

生产环境的应用入口通过主应用公开的 `apps.json` 提供。网关代理地址由部署层配置；浏览器端统一请求同源 `/api`。构建时校验环境变量格式，且拒绝以 `demo` 模式构建主应用生产包。
