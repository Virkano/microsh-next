# art-pro 功能盘点与 Microsh 拆包方案

> 本文件保留早期功能归属分析。当前发布包结构以 [四包收敛方案](./package-consolidation-plan.md) 和仓库 `packages/` 为准；下文的旧包名不再作为发布指引。

> 盘点基线：[Virkano/art-pro](https://github.com/Virkano/art-pro/tree/7500d1d2f331f8e7919676dff263f3b504447831)，提交 `7500d1d2f331f8e7919676dff263f3b504447831`。对照目录为本项目 `cmc-next`。本文是实现清单和归属约定，不表示列出的功能都已实现。此次只做源码盘点与方案，不运行构建或类型检查。

## 1. 源项目的真实边界

art-pro 是单体 Vue 3 管理前端。`src` 有 384 个文件，主要落在 `views`（109）、`components`（86）、`assets`（71）、`utils`（35）、`router`（24）、`hooks`（13）、`config`（7）、`store`（6）。它以 Element Plus、Pinia、Vue Router、vue-i18n、Tailwind、Iconify 为基础，按需接入 ECharts、Excel、富文本、视频等重依赖。

启动链是 `main.ts` 加载全局样式、Store、Router、指令、错误处理和国际化；路由守卫在首次访问时获取用户与 `getRouters`，菜单处理器转换若依菜单，组件加载器用 `import.meta.glob` 找本仓库页面，最后动态注册路由。设置面板直接操作 Pinia store；布局、表格和图表组件读取同一个 store。这一套在单体应用成立，在主子应用之间不能直接照搬共享 store、全局路由和组件路径扫描。

本项目已有主应用 `apps/shell`、子应用 `apps/workspace`，以及 `@microsh/contracts`、`access`、`micro-runtime`、`ui`、`layout`。主应用从若依获取会话和路由，以 `views` 自动发现的本地页面核对后通过桥接对象向子应用授权。准入方向是：**后端菜单决定授权，主应用只扫描自己的页面，子应用只扫描自己的页面。**

## 2. 包边界与依赖方向

| 位置 | 职责 | 依赖约束 |
| --- | --- | --- |
| `@microsh/contracts`（已有） | 主子应用协议、菜单/路由/权限/会话类型、桥接对象类型 | 纯类型与极少量常量，不依赖 Vue、Element Plus、若依接口 |
| `@microsh/config`（新增） | **唯一默认设置入口**：菜单、主题、显示、功能开关、样式、表格；选项、存储键、版本迁移和校验 | 纯配置和纯函数；UI、layout、shell 均可引用，不能反向引用它们 |
| `@microsh/access`（已有） | 若依菜单归一化后的路由授权、角色/按钮权限匹配、树与路径匹配 | 依赖 contracts；不渲染组件，不调用 HTTP |
| `@microsh/ruoyi`（新增） | 若依 Cloud 的 API client、响应适配、字典与部门/菜单数据转换、图标名称转换 | 依赖 contracts；token/401 回调由主应用注入，不拥有浏览器登录跳转 |
| `@microsh/ui`（已有，扩充） | 设计 token、Element Plus 包装、搜索/表单/表格/树/图标/操作按钮/状态组件、通用 hooks | 依赖 config；Vue/Element Plus 为 peer 或明确的单实例依赖；不依赖 shell 路由、若依 API |
| `@microsh/layout`（已有，重构） | 主应用菜单、头栏、面包屑、工作标签、设置抽屉、响应式布局和主题应用 | 依赖 contracts/config/ui；路由跳转、用户、通知等数据通过 props/事件/注入提供 |
| `@microsh/charts`（按需新增） | ECharts 基础容器、主题与 resize hook、常用图表和图表卡片 | 依赖 config/ui；独立发布，避免所有列表页装入 ECharts |
| `@microsh/extras`（按需新增） | Excel 导入导出、富文本、图片裁剪、视频、二维码等较重的可选组件 | 依赖 ui；各功能走子路径导出，按需加载 |
| `@microsh/micro-runtime`（已有） | qiankun 生命周期和独立运行适配 | 依赖 contracts；不放菜单/权限规则 |
| `apps/shell`（已有） | 登录、设置状态实例、若依管理页面、主路由、微应用编排 | 组合上述包；承担实际接口调用和权限反馈 |
| `apps/workspace` 和后续子应用 | 自己的业务页与本地路由；消费 UI、可选 charts/extras、HostBridge | 不依赖 shell 的源码、Store 或若依页面组件 |

推荐依赖方向：`contracts + config → access/ruoyi/ui/micro-runtime → layout/charts/extras → shell/children`。没有必要把所有能力收进一个 `@microsh/ui` 大包；图表、视频、富文本和 Excel 会显著增加普通管理页的依赖。

## 3. 上游逐组归属

### 3.1 默认设置、主题、样式与国际化

| art-pro 来源 | 功能 | 本项目归属与处理 |
| --- | --- | --- |
| `config/setting.ts`、`config/index.ts`、`enums/appEnum.ts` | 菜单模式/宽度、明暗主题、主色、显示开关、圆角、边框/阴影、容器宽度、过渡、标签样式 | `@microsh/config` 的 `defaultSystemSettings`、设置类型和选项；只留一处默认值。`layout` 读取并渲染，不再另写 230、主色、标签默认值 |
| `store/modules/setting.ts`、`utils/storage/*` | 设置状态、持久化、升级迁移 | `@microsh/config` 提供解析/合并/迁移工具；shell 创建状态实例；存储键带 schema 版本，用户覆盖值经过校验。子应用从桥接对象只读或读取 CSS token |
| `components/.../art-settings-panel/*` | 设置抽屉、主题/菜单/容器/基础设置、复制配置和重置 | `@microsh/layout` 内的设置面板；选项来自 config，复制/重置从同一默认对象生成，不维护第二份字段表 |
| `assets/styles/core/*`、`assets/styles/index.scss`、`custom/*` | 颜色、Element Plus、暗色、响应式、过渡、重置 | `@microsh/ui` 输出 token 与 Element Plus 样式，`@microsh/layout` 输出壳层结构样式；避免让子应用重复载入全局 reset/Tailwind，子应用根节点样式加命名空间 |
| `locales/*` | 中英文 UI 文案 | 通用组件文案作为 `@microsh/ui` 的 locale 资源，shell 管理当前语言并注入；若依管理业务文案留在 shell |
| `config/modules/headerBar.ts`、`fastEnter.ts`、`festival.ts` | 头栏按钮、快捷入口、节日配置 | 头栏/快捷入口归 layout；节日装饰为可选功能，默认不进入基础包 |

统一设置建议分组：`menu`（模式、展开/宽度、手风琴）、`theme`（light/dark/system、主色、菜单风格）、`display`（头栏按钮、面包屑、标签、语言、搜索）、`features`（进度条、色弱、水印、动画等）、`style`（圆角、边框、内容宽度、过渡、标签样式）、`table`（页大小、页大小选项、密度、条纹、边框、表头、空态、工具按钮）。`config` 只给默认值和合法范围；运行时用户偏好覆盖默认值；组件局部 props 再覆盖用户偏好。

### 3.2 布局与导航

| art-pro 来源 | 功能 | 本项目归属与处理 |
| --- | --- | --- |
| `layouts/art-menus/*` | 左侧、顶部、混合、双栏菜单，多级菜单、响应式 | `@microsh/layout`；菜单节点类型在 contracts。按设置渲染四种模式，路由由 shell 决定；先做左侧完整行为，再扩其他布局 |
| `layouts/art-header-bar/*`、`art-breadcrumb`、`art-global-search`、`art-fast-enter` | 头栏、用户菜单、面包屑、菜单搜索、快速入口 | `@microsh/layout`；搜索仅索引用户有权菜单，动作以事件通知 shell |
| `layouts/art-work-tab`、`store/modules/worktab.ts`、`utils/navigation/worktab.ts` | 多标签、关闭左右/其他、固定、刷新、滚动/触控 | `@microsh/layout` 的工作标签及状态；tab 必须以主路由全路径为键，主应用导航和卸载子应用时保持一致 |
| `layouts/art-page-content`、`art-global-component` | 页面容器、全局浮层 | 页面容器抽为 `@microsh/ui`；壳层浮层留 layout |
| `layouts/art-notification`、`art-screen-lock` | 消息通知、锁屏 | 展示组件留 layout；通知数据/锁屏认证留 shell。锁屏不能代替若依会话鉴权；不移植上游拦截开发者工具的逻辑 |
| `layouts/art-fireworks-effect`、`art-chat-window` | 节日效果、聊天浮窗 | 可选壳层扩展，不进入核心布局构建 |
| `views/index/*` | 应用总布局、RouterView | `@microsh/layout` 提供容器，shell 负责 RouterView 与微应用挂载 |
| `views/outside/Iframe.vue`、`router/core/IframeRouteManager.ts` | 外链/iframe 页面 | shell 页面和主路由处理；仅在菜单明确允许的 URL 中使用 |

### 3.3 表格、搜索、表单、树与图标

| art-pro 来源 | 功能 | 本项目归属与处理 |
| --- | --- | --- |
| `tables/art-table`、`store/modules/table.ts` | 列/插槽、选择、序号、展开、分页、空态、密度、边框、条纹、表头、全屏、高度 | `@microsh/ui` 的 `ArtTable`；默认值统一来自 config，`ElTable` 的属性/事件应透传。表格偏好按页面 ID 持久化，不做所有页面共用一份列配置 |
| `tables/art-table-header`、`hooks/core/useTableColumns.ts` | 搜索栏切换、刷新、列显隐/排序、显示配置、固定列规则 | `@microsh/ui` 的 `ArtTableHeader` + 列管理 hook；列配置以稳定 `columnKey` 存储，支持列增删后的迁移 |
| `hooks/core/useTable.ts`、`utils/table/*` | 请求、响应适配、分页、搜索、防抖、缓存、错误、刷新策略 | `@microsh/ui` 的 `useArtTable`；通用逻辑注入 fetch/responseAdapter，不内置若依。若依 `rows/total` 适配器放 ruoyi；缓存要按用户/租户/查询隔离 |
| `forms/art-search-bar`、`utils/form/responsive.ts` | 配置化字段、响应式列、展开、重置、校验、自定义插槽、查询数据控制 | `@microsh/ui` 的 `ArtSearchBar`；字段配置与 API 搜索参数分开，提交时只发送有效字段 |
| `forms/art-form`、`utils/form/validator.ts` | 配置化编辑表单、校验、表单布局 | `@microsh/ui` 的 `ArtForm` 和通用校验；用户/角色等具体校验规则留 shell |
| `examples/tables/tree.vue`、`system/menu`、`system/dept`、`system/user/.../user-dept-tree.vue` | 树表、展开/收起、树筛选/选择、部门侧栏 | `@microsh/ui` 增 `ArtTreeTable`、`ArtTreePanel`、纯函数 `buildTree`；业务字段映射留 shell/ruoyi。树表不是普通列表的客户端分页 |
| `base/art-svg-icon`、`utils/ui/menu-icon.ts`、`system/menu/.../menu-icon-picker.vue` | Iconify 图标、若依图标名映射、图标选择 | `@microsh/ui` 增 `ArtIcon`/`ArtIconPicker` 与本地图标资源；若依原始图标名映射放 ruoyi。菜单图标从 `getRouters.meta.icon` 进入 contracts，再由 layout 渲染，不能固定显示一个 `House` |
| `forms/art-button-table`、`art-button-more`、`widget/art-icon-button` | 列表操作与溢出菜单、图标按钮 | `@microsh/ui`；命令由页面处理，按钮权限由 shell/bridge 决定 |
| `directives/core/auth.ts`、`roles.ts` | 按钮/角色显示控制 | `@microsh/access` 提供判断函数；可选 Vue 指令放 ui 的独立入口，由应用显式注入授权上下文 |
| `directives/business/highlight.ts`、`ripple.ts` | 高亮/涟漪 | 可选 UI 指令，不作为页面功能前提 |

### 3.4 图表、卡片、媒体与可选组件

| art-pro 来源 | 本项目归属与处理 |
| --- | --- |
| `charts/art-{bar,dual-bar-compare,h-bar,k-line,line,map,radar,ring,scatter}-chart`、`hooks/core/useChart.ts`、`plugins/echarts.ts` | `@microsh/charts`；统一响应式、主题、ECharts 按需注册；各图表以明确数据 props 输入 |
| `cards/art-{bar-chart,data-list,donut-chart,image,line-chart,progress,stats,timeline-list}-card`、`banners/*` | 无重依赖的状态/列表/图片/进度/时间线卡片进 `@microsh/ui`；带图表的卡片进 charts；Banner 作为可选 UI 组件 |
| `forms/art-excel-import`、`art-excel-export` | `@microsh/extras/excel`；解析/序列化在包内，若依导入/导出接口调用由 shell 页面负责 |
| `forms/art-wang-editor`、`media/art-cutter-img`、`art-video-player` | 分别放 `@microsh/extras/editor`、`image`、`video`，按需异步加载；不拖入核心 UI |
| `others/art-menu-right`、`art-watermark`、`forms/art-drag-verify`、`text-effect/*`、二维码示例 | 通用但可选的 UI 扩展；拖拽验证不视为后端安全校验 |
| `business/comment-widget`、`layouts/art-chat-window`、`utils/socket/*` | 评论/聊天业务模块，留具体业务子应用；socket 工具只有出现第二个使用者时再抽包 |
| `apps/workspace/src/views/components/*`、`views/examples/*` | 子应用本地组件目录与功能示例页，供公共包验收和用法展示；若依菜单只负责角色授权 |

### 3.5 路由、权限、接口及页面

| art-pro 来源 | 本项目归属与处理 |
| --- | --- |
| `router/core/{MenuProcessor,RouteRegistry,RouteTransformer,ComponentLoader,RouteValidator,RoutePermissionValidator,IframeRouteManager}`、`router/guards/*`、`router/modules/*` | `@microsh/access` 保留菜单/权限/路径的纯规则；shell 实现动态路由编排。不能把上游 `import.meta.glob('../../views/**/*.vue')` 放公共包，因为子应用有自己的构建图 |
| `store/modules/{user,menu}.ts`、`hooks/core/useAuth.ts`、`api/auth.ts` | shell 的会话与导航状态；通用授权判断在 access；若依 endpoint 和响应类型在 ruoyi。子应用从 HostBridge 读会话/授权，不复制登录态 |
| `utils/http/*`、`api/system-manage.ts`、`types/api/*` | `@microsh/ruoyi` 提供可注入 token 的 HTTP client、Cloud 响应适配和按领域拆分的 API。不要让 ui import axios 或 `/api/system/*` |
| `views/auth/*`、`views/exception/*`、`views/result/*` | shell 页面；登录与错误页面使用通用 UI 视觉，但主应用独占跳转与授权处理 |
| `views/system/{user,role,menu,dept,post,dict,config,notice,user-center}/*` | shell 的 `features/system` 分领域页面和表单。用户、角色、菜单、部门、岗位、字典、参数、公告属于若依管理业务，不发布成通用组件 |
| `views/monitor/{online,job,operlog,logininfor,server,cache,druid}/*` | shell 的 `features/monitor`；只有已接入的 Cloud API 页面加入主应用。Druid 是独立监控入口，按部署配置处理 |
| `views/dashboard/*`、`views/article/*`、`views/change/*`、`views/system/nested/*` | 示例业务数据和演示页面，不是主框架必要功能；提炼可复用图表/卡片/路由行为，实际页面由业务项目重写 |

### 3.6 其余 hooks、状态与基础设施

| art-pro 来源 | 本项目归属与处理 |
| --- | --- |
| `hooks/core/useTheme.ts`、`useLayoutHeight.ts`、`useHeaderBar.ts`、`useFastEnter.ts` | 主题与布局测量、头栏、快捷入口由 layout 实现；主题默认值取 config，实际用户状态只由主应用维护 |
| `hooks/core/useTableHeight.ts`、`useTableColumns.ts`、`useTable.ts` | 表格测量、列管理、请求状态由 ui 实现；若依响应字段由 ruoyi 适配 |
| `hooks/core/useAuth.ts`、`useAppMode.ts` | 授权判断进 access；前端/后端模式是 shell 的开发部署配置，生产授权始终依赖后端菜单 |
| `hooks/core/useChart.ts` | charts 独立实现，不让基础 ui 引入 ECharts |
| `hooks/core/useCommon.ts`、`useCeremony.ts` | 通用格式化/窗口操作按用途下沉 ui/layout；节日功能为 layout 可选插件 |
| `store/modules/{setting,table,worktab,menu,user}.ts` | 分别由 config 的设置模型、ui 的表格偏好、layout 的标签状态、shell 的菜单状态与会话状态承接；不让子应用共享单例 Pinia |
| `utils/ui/{colors,animation,tabs,loading,iconify-loader,menu-icon,emojo}.ts` | 颜色/token、动画、标签、加载与图标进 ui/layout；若依 icon 名映射进 ruoyi；表情数据仅在具体功能需要时加载 |
| `utils/sys/{error-handle,upgrade,mittBus,console}.ts`、`utils/socket/*` | 错误边界与版本升级由 shell 控制；跨应用事件优先用 HostBridge 的显式方法，socket 留具体业务应用；控制台装饰不进入生产核心包 |
| `types/{config,component,router,store,common,api}`、`enums/*` | 类型跟随拥有行为的包：跨应用协议进 contracts，UI 类型进 ui，若依 DTO 进 ruoyi，设置枚举进 config；避免复制一份全局 `types` 包 |
| `config/assets/images.ts`、`config/modules/component.ts`、`assets/images/*` | 布局预览图片跟 layout，组件示例素材跟 showcase；业务插画由使用它的应用拥有，不进入全局配置 |
| `mock/*`、`scripts/clean-dev.ts`、`views/examples/*` | 演示数据、清理脚本、示例视图只进 showcase/开发工具，不进入主应用发行包 |

## 包发布与子应用消费约定

- 每个 `@microsh` 包显式导出组件、类型与样式入口；可选包按 `@microsh/extras/excel` 等子路径导出，避免无关依赖进入子应用。
- Vue、Vue Router、Element Plus 等运行时在主子应用分别安装时保持兼容版本；公共包声明 peer 范围，避免组件包私藏第二个 Vue 实例。实际运行时是否共享由微前端构建与部署配置决定。
- `@microsh/ui/theme.css` 只定义 token；Element Plus 基础样式由应用入口按需加载一次；布局 CSS 属于 layout。子应用局部样式使用应用根类命名空间。
- 包不得读取 shell 的 `session.ts`、`router.ts` 或绝对 `/api` 地址。若依 client 通过创建参数注入 `baseUrl`、`getToken`、`onUnauthorized`；在主应用中组装实例。
- 主应用将若依 `getRouters` 的路径与本地 `views` 文件路由核对后产生 grants。子应用仅根据 grant 启用自己的本地页面，菜单与按钮权限由桥接对象传入；后端继续校验 API 权限。

## 4. 对照当前实现：下一步真正要补的部分

| 能力 | 目前状态 | 下一步完成标准 |
| --- | --- | --- |
| 系统默认值 | 已创建 `@microsh/config`，布局、表格、主应用与示例子应用开始引用 | 继续将其余组件局部默认值归拢；补充设置 schema 版本升级策略与界面项映射 |
| 布局 | 左侧菜单折叠后保留图标；工作标签已拆出，支持切换、关闭、刷新、关闭左右/其他/全部、右键菜单和溢出滚动 | 继续逐项补齐顶部/混合/双栏布局模式与设置面板选项 |
| 表格与搜索 | 已有 `ArtTable`、`ArtTableHeader`、`ArtSearchBar`、`useArtTable`、分页/筛选/列控制的基础实现 | 高度与空态、固定列、列配置迁移、移动端分页、状态恢复、业务页逐页检查字段/排序/导出/批量操作 |
| 树组件 | 菜单/部门页局部使用树数据与 ElTable 树属性 | 抽出 `ArtTreeTable`、`ArtTreePanel` 和树构造/搜索工具；菜单、部门、用户部门树复用 |
| 图标 | 已接通若依 `meta.icon`、本地 Remix 图标、`ArtIcon` 与 `ArtIconPicker`；若依名称映射暂放 `access` | 建立 `@microsh/ruoyi` 时把若依名称映射移入适配包；继续核对真实菜单数据与图标选择体验 |
| 编辑表单 | 通用 `AdminEditorDialog` 与表格页分离；角色权限树和若依字段由各模块描述驱动 | 将复杂模块的专用校验和字段交互继续沉到领域组件；再评估公共 `ArtForm` |
| 若依管理页 | 12 个路由页面按 URL 位于 `views/system/` 和 `views/monitor/`，字段定义分文件；列表、编辑和特殊动作各有公共层 | 逐页复核详情、树、选择器、权限与列表体验；按复杂度进一步拆出领域页面组件 |
| 图表/媒体/演示 | 尚无独立可选包 | 核心框架完成后再抽 charts/extras；示例页放 showcase，不作为 shell 的业务入口 |

## 5. 实施顺序与完成标准

1. **配置基座**：新增 `@microsh/config`，定义唯一默认值和设置覆盖规则；将 layout、table、search 的硬编码改为配置引用。用户偏好按版本存储，旧 `microsh-layout-settings` 可迁移。
2. **主框架细节**：补菜单图标和层级、四种布局模式、完整工作标签、设置面板的所有基础选项；统一 token 与 Element Plus 视觉。主应用在各模式下都能按若依角色菜单显示正确入口。
3. **列表组件族**：补表单、树表、树面板、图标选择器；统一搜索项模型、分页、列控制、空态、加载态、表格操作。建立独立 showcase 页面覆盖不同列和树形数据。
4. **若依页落地**：领域入口和字段定义已拆分，见 `docs/admin-module-structure.md`；继续逐页核对列宽、排序、过滤、页大小、批量操作、弹窗布局和移动端表现。
5. **可选包**：图表、导入导出、编辑器、图片/视频按实际需求接入，保持子应用按需引用。

每一阶段的验收看实际行为：主应用与独立运行子应用都能使用公共包；不同角色的菜单/按钮/直达路由一致；主题和表格设置刷新后保持；列表的筛选、分页、树展开与选择不会互相覆盖。

## 6. 不直接沿用的上游做法

- 上游的单例 Pinia/Router、`@/` 路径别名、自动全局注册和组件目录扫描不能成为公共包契约；全部改成显式参数、props、事件和子应用本地导入。
- 上游默认设置和 `SettingActions.vue` 各有字段清单，修改时需手工同步；本项目只保留一个 typed schema，设置面板和复制/重置从 schema 派生。
- 上游权限兜底会把部分无权限路径导航回首页；本项目保留明确的 403/禁止访问反馈，并以 Cloud 服务端鉴权为最终边界。
- 图表、编辑器、视频、Excel、演示页面不会整体打入 `@microsh/ui` 或主应用首屏。
- 当前微应用关闭了 qiankun 样式隔离以共享 Element Plus CSS 变量；后续公共样式只能写在 token/包命名空间中，不能把上游全局重置样式直接注入每个子应用。
