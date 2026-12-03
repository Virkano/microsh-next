# Microsh 微前端起步项目

位于旧 `cmc` 目录的同级目录，作为新的 Vue 3 项目独立开发。旧项目只提供架构思路，仓库中不包含旧业务代码。

主应用直接使用 [art-pro](https://github.com/Virkano/art-pro) 的主题变量、布局 SCSS 和登录插画，并按其浅色侧栏、蓝色主题、顶部工具栏与工作标签组织页面。组件封装进 `@microsh/ui`；接口仍连接本地 RuoYi-Cloud。来源文件和改造边界见 [适配记录](docs/art-pro-adaptation.md)。

![主应用界面](docs/previews/shell.png)

登录页预览：[查看截图](docs/previews/login.png)。管理页预览：[查看截图](docs/previews/admin.png)。

主应用已接入若依用户、角色、菜单、部门、岗位、字典、参数、通知、日志、在线用户和定时任务管理。页面按 URL 放在 `apps/shell/src/views/system/` 和 `views/monitor/`；共享的列表和编辑能力集中在 `apps/shell/src/admin/`。路由约定见 [主子应用文件路由](docs/file-based-routing.md)，模块结构见 [管理模块结构](docs/admin-module-structure.md)。

## 结构

| 目录 | 作用 | 交付方式 |
| --- | --- | --- |
| `apps/shell` | 主应用：登录、应用清单、路由拦截、统一布局、qiankun 挂载 | 独立静态站点 |
| `apps/workspace` | 示例子应用：独立 Vue 3 路由与页面 | 独立静态目录 |
| `packages/contracts` | 主子应用通信类型 | `@microsh/contracts` npm 包 |
| `packages/access` | 若依菜单白名单映射、路由和按钮权限判断 | `@microsh/access` npm 包 |
| `packages/micro-runtime` | Vue 3 子应用生命周期封装 | `@microsh/micro-runtime` npm 包 |
| `packages/ui` | art-pro 主题与 ArtPageCard、ArtIconButton、ArtStatCard、ArtSearchBar、ArtTable | `@microsh/ui` npm 包 |
| `packages/layout` | art-pro 布局结构、侧栏、顶栏、工作标签 | `@microsh/layout` npm 包 |

包名统一使用你的 npm 组织 `@microsh`。`.npmrc` 让该组织的包从 `https://registry.npmjs.org/` 获取，其他包从 `https://registry.npmmirror.com/` 获取。仓库不保存 npm 令牌。

## 开发

需要 Node.js 24+ 和 pnpm 11。若依后端位于 `/Users/zhaozhenchao/Kano/Java/RuoYi-Cloud`，本机开发配置在 `apps/shell/.env.local`，网关地址为 `http://127.0.0.1:8080`。首次执行：

```bash
pnpm install
pnpm dev
```

- 主应用：`http://localhost:3000/`
- 子应用独立运行：`http://localhost:3001/workspace/`
- 验证登录回跳：在未登录状态打开 `http://localhost:3000/workspace/detail/42`，输入若依账号、密码和验证码。示例数据库自带 `admin/admin123` 账号。
- 只运行一个应用：`pnpm dev:shell` 或 `pnpm dev:workspace`。主应用挂载子应用时两个服务都必须运行。

开发环境默认通过 `.env.local` 使用若依网关。若只想验证前端架构，可将 `VITE_AUTH_MODE` 改为 `demo`，此时任意非空账号和密码可登录，无需后端。

主应用读取 `apps.dev.json`，通过 `http://localhost:3001/` 加载子应用。子应用的 Vite 插件把入口标记为 qiankun 生命周期模块；`@microsh/micro-runtime` 在主应用提供的容器里创建和卸载 Vue 实例。子应用也可以在自己的端口独立运行。主子应用分别从自己的 `views` 自动生成页面路由；挂载后由若依返回的角色路由控制准入。

主应用和子应用导入 `@microsh/ui/element.css`、`@microsh/ui/components.css`，主应用再导入 `@microsh/layout/style.css`。子应用可以直接 `import { ArtPageCard, ArtSearchBar, ArtTable } from '@microsh/ui'`。Element Plus 的 CSS 变量需要定义在文档根节点，因此 qiankun 对此子应用关闭 CSS `@scope` 隔离；子应用自有样式应统一写在应用根类（如 `.workspace-app`）之下。公共组件样式和设计变量由 `@microsh/ui` 统一版本管理。

Vite 8 默认会在普通 HTML 构建中移除未被页面自身使用的入口导出。子应用构建因此额外声明一个 `micro` 入口，并将生产 HTML 的 `entry` 脚本指向保留 `bootstrap`、`mount`、`unmount` 导出的模块；构建时会检查这些导出。

## 构建与生产部署

```bash
pnpm typecheck
pnpm build
```

构建结果在 `apps/shell/dist` 和 `apps/workspace/dist`。部署时：

1. 将 `apps/workspace/dist` 发布到 `/micro/workspace/v0.1.0/` 对应的静态目录。
2. 将 `apps/shell/dist` 发布为站点根目录。`apps/shell/public/apps.json` 会随主应用构建进入根目录，当前指向 `/micro/workspace/v0.1.0/`。
3. 让服务器把主应用路由（包括 `/workspace`、`/system`、`/monitor`）回退到主应用 `index.html`，将 `/micro/workspace/v0.1.0/` 映射到子应用文件，并把 `/api/` 去前缀代理到若依网关。参考 [Nginx 配置](deploy/nginx.example.conf)。

子应用的 Vite `APP_BASE` 必须与清单里的 `entry` 一致。当前两者默认为 `/micro/workspace/v0.1.0/`。发布新版本时先上传新版本目录，再更新 `apps.json` 中的入口并发布清单；旧版本目录保留到正在访问的浏览器会话结束。

主应用使用若依网关的现有接口：

| 请求 | 行为 |
| --- | --- |
| `GET /api/code` | 返回验证码图片、`uuid` 和启用状态 |
| `POST /api/auth/login` | 接收账号、密码、验证码及 `uuid`，返回 `access_token` |
| `GET /api/system/user/getInfo` | 携带 Bearer token，返回用户与角色；页面刷新时用它恢复登录状态 |
| `GET /api/system/menu/getRouters` | 携带 Bearer token，返回该角色可见的菜单路由 |
| `DELETE /api/auth/logout` | 携带 Bearer token，退出登录 |

主应用在加载路由前先校验会话。未登录访问 `/workspace/detail/42` 时，路由守卫跳转到 `/login?redirect=/workspace/detail/42`；登录后校验回跳路径属于已注册应用，再回到原地址。主应用同时从 `getInfo` 取得角色与按钮权限，从 `getRouters` 取得角色路由。主应用自动发现 `views` 中的页面，再按若依返回的路径授权；子应用也自动发现自己的页面，主应用只传递授权结果。前端判断控制菜单和页面访问；业务 API 仍须由若依服务端鉴权。token 当前放在本标签页 `sessionStorage`。

首次初始化后执行 `/Users/zhaozhenchao/Kano/Java/RuoYi-Cloud/sql/microsh_workspace.sql`，为若依增加 6000–6003 号示例菜单和权限。管理员拥有概览、隐藏详情和按钮权限；普通角色只分配概览。若后续在若依后台修改角色菜单，用户重新登录或刷新页面时会重新获取权限。

## 增加子应用

以 `apps/workspace` 为模板创建新的 Vue 3 应用，使用 `@microsh/contracts`、`@microsh/micro-runtime`、`@microsh/ui` 实现生命周期、统一组件和主子通信。为它分配唯一的 `name`、`routeBase`、开发端口和生产静态版本路径；把相同信息加入 `apps.dev.json`、`apps.json`，并在 Nginx 中新增该版本路径的静态映射。子应用在自己的 `views` 下建页面，按 [文件路由约定](docs/file-based-routing.md) 生成路径，再在若依菜单和角色中配置这些完整路径。构建时的 `APP_BASE` 与清单 `entry` 保持一致。

## 私有包发布

五个 `@microsh` 包已具备独立构建和打包元数据，还没有发布。先用你的 npm 账号登录组织仓库，并确认账号有 `@microsh` 包的发布权限，然后构建、检查包内容和发布：

```bash
npm login --scope=@microsh --registry=https://registry.npmjs.org/
pnpm build:packages
pnpm --filter @microsh/contracts pack
pnpm --filter @microsh/access pack
pnpm --filter @microsh/micro-runtime pack
pnpm --filter @microsh/ui pack
pnpm --filter @microsh/layout pack
pnpm --filter @microsh/contracts publish --registry=https://registry.npmjs.org/
pnpm --filter @microsh/access publish --registry=https://registry.npmjs.org/
pnpm --filter @microsh/micro-runtime publish --registry=https://registry.npmjs.org/
pnpm --filter @microsh/ui publish --registry=https://registry.npmjs.org/
pnpm --filter @microsh/layout publish --registry=https://registry.npmjs.org/
```

发布到公开或私有范围由 `@microsh` 组织权限和发布参数决定；若使用公开 scoped 包，发布命令增加 `--access public`。未来将应用中的 `workspace:^` 改成已发布的版本范围即可在独立仓库里复用这些包。发布前对 RC 版 qiankun 做生产环境兼容性验证；当前锁定的是 qiankun 3 RC 版本。
