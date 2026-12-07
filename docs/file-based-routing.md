# 主子应用文件路由约定

## 唯一约定

`views` 只放页面。Vite 在构建时用 `import.meta.glob('./views/**/*.vue')` 发现页面，`@microsh/core` 的 `discoverPages` 把文件名转换成路由。主应用和每个子应用各扫描自己的源码；主应用不读取或登记子应用的页面文件。

| 文件 | 本应用内路径 | 主应用中的完整路径 |
| --- | --- | --- |
| `apps/shell/src/views/system/user/index.vue` | `/system/user` | `/system/user` |
| `apps/shell/src/views/system/log/operlog/index.vue` | `/system/log/operlog` | `/system/log/operlog` |
| `apps/workspace/src/views/overview/index.vue` | `/overview` | `/workspace/overview` |
| `apps/workspace/src/views/detail/[id].vue` | `/detail/:id` | `/workspace/detail/:id` |

- `index.vue` 对应所在目录；`[id].vue` 对应 `:id` 参数。目录和普通页面文件只使用小写字母、数字、短横线；动态参数使用字母开头的方括号名称。
- 同一路径出现两个页面时启动失败。`views` 中不要放可复用组件、弹窗或非页面 `.vue` 文件；它们放在 `admin/shared` 或应用的 `components` 下。
- 主应用的登录页、统一异常页和微应用挂载页位于 `src/pages`，由主路由显式注册。403、404、500 共用 `ExceptionView.vue`；子应用不保存异常页组件。
- 修改页面目录会改变 URL，必须同步调整若依菜单的 `path` 和已有书签。前端不另写别名表。

## 权限与导航

1. 主应用从 `getInfo` 取得角色和按钮权限，从 `getRouters` 取得该角色可访问的菜单路由。刷新页面和登录后都会重新请求。
2. 主应用把 `getRouters` 中的完整路径与自动发现的主应用页面路径匹配。只有两者都有的页面才成为可访问路由和可见菜单；直接访问存在但未授权的主应用页面进入 403，不存在的页面进入 404。
3. 子应用的完整路径必须落在应用清单登记的 `routeBase` 下。主应用把若依返回的这些路径作为授权结果交给子应用；子应用用自己的文件路由加载页面，并通过 `HostBridge.canVisit` 复核权限。已存在但未授权的页面调用 `HostBridge.showException(403)`，文件路由中不存在的页面调用 `showException(404)`，子应用加载或渲染失败时调用 `showException(500)`。主应用渲染统一异常页，不保存子应用的逐页路径或组件映射。子应用独立开发时通过 `VITE_SHELL_ORIGIN` 跳转到主应用异常页，生产环境默认同源。`VITE_SHOW_LOCAL_ROUTES` 只控制子应用的路由清单入口：开发环境默认显示，生产环境默认隐藏；清单从文件路由生成，未授权项不可点击，动态路由仅展示路径。
4. 菜单显示由若依菜单状态和角色勾选决定，按钮操作由 `getInfo.permissions` 决定。后端 API 继续做最终鉴权。若依的 `component` 字段仍按若依菜单要求填写；前端不再用它建立第二份组件映射，页面匹配以完整路径为准。
5. 若依返回的 `http(s)` 外链只作为菜单项打开新窗口，不生成站内路由和工作标签。内嵌网页需要单独的 iframe 页面实现。

主应用挂载子应用时，浏览器地址只由主路由写入。子应用使用带 `routeBase` 的内存路由：启动时从 `HostBridge.getCurrentPath()` 定位页面，子应用内部跳转调用 `HostBridge.navigate()` 更新主路由，主应用菜单、工作标签和浏览器前进后退通过 `onPathChange()` 同步回子路由。子应用独立运行时继续使用 Web History。这样离开子应用时不会由已卸载的子路由把地址改回旧页面。403、404、500 不进入工作标签；加载旧标签缓存时也会清理异常页。

## 菜单顺序

若依菜单表的 `order_num` 是同一父菜单下的显示顺序。后端按 `parent_id, order_num` 查询并通过 `getRouters` 返回有序菜单树；主应用按这棵树的原顺序生成侧栏、子菜单和外链。`views` 文件发现顺序与子应用清单顺序都不改变菜单顺序。调整顺序只需修改若依菜单管理中的“显示顺序”，重新加载菜单权限后生效。排序值相同的兄弟菜单没有稳定的先后保证，需配置不同的顺序值。

`apps/shell/src/page-routes.ts`、`apps/workspace/src/page-routes.ts` 只负责调用文件发现器和注册框架页，不维护业务页面数组。增加业务页面时，在对应应用的 `views` 下建文件，再在若依菜单中配置路径并给角色授权。增加子应用时，只在应用清单登记应用名、`routeBase` 和入口地址；逐页路由仍归子应用所有。
