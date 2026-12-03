# 主应用管理模块结构

参考 art-pro 的布局组件和工作标签拆法，同时保留若依 Cloud 的接口、角色菜单和按钮权限模型。

## 页面与公共层

```text
apps/shell/src/
├── router.ts、page-routes.ts          登录守卫与 views 文件路由
├── pages/                            登录、403、404、微应用挂载页
├── views/system/                    系统管理页，目录对应 URL
│   ├── user/、role/、menu/ ...        各模块的 index.vue 与 module.ts
│   ├── log/operlog/、log/logininfor/ 日志页面
│   └── dict/data-module.ts           字典数据字段描述
├── views/monitor/                   在线用户、定时任务页面
└── admin/
    ├── shared/
    │   ├── AdminPage.vue             搜索、列表与页面编排
    │   ├── AdminEditorDialog.vue     通用编辑器及角色权限树
    │   └── AdminActionDialogs.vue    任务日志弹窗
    ├── modules.ts                     模块注册表
    ├── module-schema.ts               字段、模块类型和通用选项
    ├── useAdminTable.ts               加载、树筛选、排序、分页、批量删除
    ├── useAdminEditor.ts              增删改、选项和角色权限提交
    ├── useAdminActions.ts             特殊操作分发
    ├── tree.ts、errors.ts、api.ts       树、错误与 Cloud 请求适配

packages/layout/src/WorkTabs.vue       主应用工作标签与操作菜单
```

管理模块的路由由 `page-routes.ts` 从 `views` 自动发现并懒加载。每个入口只负责选定对应的模块；新增字段和列表列首先改本模块的 `module.ts`。跨模块的表格或编辑行为改公共 composable；仅本模块使用的 API 操作和弹窗放回该模块目录。字典类型和字典数据使用不同描述，切换通过 URL 查询参数保存状态。

侧栏菜单和可访问路由由若依 `getRouters` 与自动发现的页面共同决定。按钮调用前使用当前权限标识检查，后端接口继续做最终授权。子应用也使用父应用提供的权限映射，并从自己的 `views` 自动生成页面路由。

工作标签由布局包管理，使用浏览器存储恢复；提供切换、关闭、刷新、关闭左侧、右侧、其他、全部以及横向滚动。折叠侧栏始终显示菜单图标；若若依菜单没有图标，使用统一的默认图标。
