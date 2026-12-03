# art-pro UI 适配记录

上游：[Virkano/art-pro](https://github.com/Virkano/art-pro)，使用的源码版本 `7500d1d2f331f8e7919676dff263f3b504447831`。

| 上游文件 | 本项目位置 | 使用方式 |
| --- | --- | --- |
| `src/assets/styles/core/tailwind.css` 的明暗主题变量 | `packages/ui/src/upstream/art-pro-variables.css` | 保留原始颜色变量，去掉 Tailwind 指令；主色采用上游默认 `#5D87FF` |
| `src/views/index/style.scss` | `packages/layout/src/upstream/app-layout.scss` | 直接编入 `PlatformLayout.vue`，保留布局容器和响应式规则 |
| `src/assets/images/svg/login_icon.svg` | `apps/shell/public/art-pro-login.svg` | 登录页直接使用插画 |

`PlatformLayout.vue` 按参考图调整为 228px 白色侧栏、61px 顶栏、51px 工作标签栏和浅色内容区域，保留 Microsh 品牌及主子应用路由协议。菜单图标采用上游的 `getRouters.meta.icon` → 若依名称归一化 → Iconify 渲染链；`@microsh/ui` 内置 Remix 图标数据，并提供 `ArtIcon` 和 `ArtIconPicker`。系统默认值集中于 `@microsh/config`，布局和表格从同一入口读取。表格、搜索、操作按钮等通用组件通过 props、slots、事件与主应用解耦。完整拆包归属见 [功能盘点与拆包方案](./art-pro-package-plan.md)。

认证通过同源 `/api` 代理调用本地 RuoYi-Cloud 的 `/code`、`/auth/login`、`/system/user/getInfo`、`/system/menu/getRouters` 和 `/auth/logout`。主应用将若依菜单与 `views` 自动发现的本地页面按路径匹配，再把子应用路由授权和按钮权限传给子应用。
