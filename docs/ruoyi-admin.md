# 主应用的 RuoYi-Cloud 管理模块

主应用从自己的 `views` 自动生成页面路由。若依 `getRouters` 决定角色可见菜单和准入路径；子应用从自己的 `views` 自动生成页面路由，主应用不复制子应用组件表。按钮同时检查 `getInfo.permissions`，接口仍由 Cloud 服务端鉴权。文件和路径规则见 [主子应用文件路由](./file-based-routing.md)。

若依菜单表中 `is_frame=0` 且 `path` 为 `http(s)` 的外链，由 `getRouters` 按角色返回后渲染在菜单中。点击时在新窗口打开原地址，不注册主应用路由，也不加入工作标签。需要在框架内嵌的 `is_frame=1` 内链属于另一种页面类型，不能用外链菜单代替。工作标签只在当前登录期间恢复；登出或重新登录会清除旧标签，刷新页面仍可恢复当前会话的标签。

| 若依菜单 | 主应用地址 | 已接入的操作 | Cloud API 前缀 |
| --- | --- | --- | --- |
| 用户管理 | `/system/user` | 查询、新增、编辑、删除、重置密码、启停、部门/岗位/角色 | `/system/user` |
| 角色管理 | `/system/role` | 查询、新增、编辑、删除、启停、菜单权限树、父子联动与全选 | `/system/role`、`/system/menu` |
| 菜单管理 | `/system/menu` | 查询、新增、编辑、删除、上级菜单、类型、路由和按钮权限 | `/system/menu` |
| 部门管理 | `/system/dept` | 查询、新增、编辑、删除、上级部门 | `/system/dept` |
| 岗位管理 | `/system/post` | 查询、新增、编辑、删除 | `/system/post` |
| 字典管理 | `/system/dict` | 类型和数据项各自查询、新增、编辑、删除、刷新缓存 | `/system/dict/type`、`/system/dict/data` |
| 参数设置 | `/system/config` | 查询、新增、编辑、删除、刷新缓存 | `/system/config` |
| 通知公告 | `/system/notice` | 查询、新增、编辑、删除 | `/system/notice` |
| 操作日志 | `/system/log/operlog` | 查询、按条删除、清空 | `/system/operlog` |
| 登录日志 | `/system/log/logininfor` | 查询、按条删除、清空 | `/system/logininfor` |
| 在线用户 | `/monitor/online` | 查询、强制下线 | `/system/online` |
| 定时任务 | `/monitor/job` | 查询、新增、编辑、删除、启停、立即运行、查看执行日志 | `/schedule/job` |

`/monitor/job` 是前端页面地址；网关接口实际走 `/schedule/job`。开发和生产均使用浏览器同源 `/api/*`，代理去掉 `/api` 后转给若依网关，避免 `/system/user` 页面地址与后端 `/system/user` 接口冲突。

Sentinel、Nacos 和若依官网是外部页面；它们不属于 Cloud 的业务管理 API，本项目没有把外部控制台嵌入主应用。系统工具及其子菜单已从本地菜单数据、初始化 SQL 和主应用代码中移除。个人资料接口 `/system/user/profile` 属于用户自服务，不是角色菜单中的管理页。

## 验证

使用本地 RuoYi-Cloud 网关、MySQL、Redis 和 Nacos，逐页验证上述 12 个入口可查询。通过真实浏览器执行用户、角色、菜单、部门、岗位、字典类型、字典数据、参数、通知的新增与删除，并验证部门编辑、角色菜单勾选。非管理员的数据范围由其所属部门及下级部门决定；角色页面不配置部门范围。临时测试数据均已删除。创建只拥有工作台概览菜单的临时角色和用户后，直达 `/system/user` 会进入 403，侧栏仅显示概览。

生产 Nginx 下验证 `/system/user` 深链接返回主应用 HTML、`/api/system/user/getInfo` 转发到 Cloud，以及 12 个页面和子应用概览可加载。部署模板见 `deploy/nginx.example.conf`；主应用、子应用和后端服务仍需分别部署和运行。
