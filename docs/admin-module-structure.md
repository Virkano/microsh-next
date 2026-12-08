# 主应用管理模块结构

参考 [art-pro](https://github.com/Virkano/art-pro) 的 `views/<模块>/index.vue` 与局部 `components/` 拆法，页面自己维护搜索、表格列、操作入口和弹窗 DOM。若依 Cloud 仍负责角色菜单、按钮权限和数据接口。

```text
apps/shell/src/
├── api/
│   ├── auth.ts、token.ts、client.ts    认证端点与主应用请求配置
│   ├── crud.ts                        若依通用增删改查端点
│   ├── system/                       用户、日志、表单选项等系统接口
│   └── monitor/                      在线用户、定时任务接口
├── views/
│   ├── system/<模块>/
│   │   ├── index.vue                   页面 DOM、权限判断和操作编排
│   │   ├── module.ts                   本模块字段、搜索列与表格配置
│   │   ├── use*Editor.ts               仅本模块需要的编辑逻辑
│   │   └── components/*-dialog.vue        页面专属弹窗
│   └── monitor/<模块>/...             同样的约定
├── composables/crud/                 不依赖具体页面的表格和编辑生命周期
├── styles/admin-pages.css            管理页共用视觉规则
├── page-routes.ts                    从 views 自动发现页面，忽略 components
└── components/                       跨页面复用、但不适合发布成包的组件

packages/core/src/http/client.ts        可发布的 Axios 请求工厂
packages/ui/                            可发布的表格、搜索、按钮和表单组件
```

新增管理页面时，在 `views` 中建立对应目录并定义自己的 `index.vue`、`module.ts`；页面使用 `useCrudTable` 和 `useCrudEditor` 组合通用 CRUD，需要专属表单行为时在本目录建立 `use*Editor.ts`。业务请求放到 `api` 对应域目录。跨应用能复用的 UI 放在 `@microsh/ui`；仅主应用使用的组件放在应用级 `components`，页面专属组件放在该页面的 `components`。

主应用 `api/client.ts` 向 `@microsh/core/http` 注入网关路径和令牌获取函数。包内封装通用 Axios 行为；后端响应协议由主应用的 `api/response.ts` 校验，请求包不依赖会话存储。菜单和可访问路由仍由若依 `getRouters` 与本地页面发现结果共同决定。
