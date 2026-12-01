# Microsh 微前端起步项目

位于旧 `cmc` 目录的同级目录，作为新的 Vue 3 项目独立开发。旧项目只提供架构思路，仓库中不包含旧业务代码。

## 结构

| 目录 | 作用 | 交付方式 |
| --- | --- | --- |
| `apps/shell` | 主应用：登录、应用清单、路由拦截、统一布局、qiankun 挂载 | 独立静态站点 |
| `apps/workspace` | 示例子应用：独立 Vue 3 路由与页面 | 独立静态目录 |
| `packages/contracts` | 主子应用通信类型 | `@microsh/contracts` npm 包 |
| `packages/micro-runtime` | Vue 3 子应用生命周期封装 | `@microsh/micro-runtime` npm 包 |

包名统一使用你的 npm 组织 `@microsh`。`.npmrc` 让该组织的包从 `https://registry.npmjs.org/` 获取，其他包从 `https://registry.npmmirror.com/` 获取。仓库不保存 npm 令牌。

## 开发

需要 Node.js 24+ 和 pnpm 11。首次执行：

```bash
pnpm install
pnpm dev
```

- 主应用：`http://localhost:3000/`
- 子应用独立运行：`http://localhost:3001/workspace/`
- 验证登录回跳：在未登录状态打开 `http://localhost:3000/workspace/detail/42`，输入任意非空账号和密码；仅开发模式使用浏览器 `sessionStorage` 模拟会话。
- 只运行一个应用：`pnpm dev:shell` 或 `pnpm dev:workspace`。主应用挂载子应用时两个服务都必须运行。

主应用读取 `apps.dev.json`，通过 `http://localhost:3001/` 加载子应用。子应用的 Vite 插件把入口标记为 qiankun 生命周期模块；`@microsh/micro-runtime` 在主应用提供的容器里创建和卸载 Vue 实例。子应用也可以在自己的端口独立运行。

Vite 8 默认会在普通 HTML 构建中移除未被页面自身使用的入口导出。子应用构建因此额外声明一个 `micro` 入口，并将生产 HTML 的 `entry` 脚本指向保留 `bootstrap`、`mount`、`unmount` 导出的模块；构建时会检查这些导出。

## 构建与生产部署

```bash
pnpm typecheck
pnpm build
```

构建结果在 `apps/shell/dist` 和 `apps/workspace/dist`。部署时：

1. 将 `apps/workspace/dist` 发布到 `/micro/workspace/v0.1.0/` 对应的静态目录。
2. 将 `apps/shell/dist` 发布为站点根目录。`apps/shell/public/apps.json` 会随主应用构建进入根目录，当前指向 `/micro/workspace/v0.1.0/`。
3. 让服务器把 `/workspace` 及其深层路径回退到主应用 `index.html`，将 `/micro/workspace/v0.1.0/` 映射到子应用文件，并代理 `/api/` 到身份服务。参考 [Nginx 配置](deploy/nginx.example.conf)。

子应用的 Vite `APP_BASE` 必须与清单里的 `entry` 一致。当前两者默认为 `/micro/workspace/v0.1.0/`。发布新版本时先上传新版本目录，再更新 `apps.json` 中的入口并发布清单；旧版本目录保留到正在访问的浏览器会话结束。

生产身份服务需要提供同源接口：

| 请求 | 行为 |
| --- | --- |
| `GET /api/session` | 有效会话返回 `200` 和 `{ "userId": "...", "displayName": "...", "roles": [] }`；无会话返回 `401` |
| `POST /api/session` | 接收 `{ "username": "...", "password": "..." }`，成功时设置 HttpOnly 会话 Cookie，并返回同样的会话对象 |
| `DELETE /api/session` | 清除会话 Cookie |

主应用在加载路由前先读取会话。未登录访问 `/workspace/detail/42` 时，路由守卫跳转到 `/login?redirect=/workspace/detail/42`；登录后校验回跳路径属于已注册应用，再回到原地址，随后 qiankun 加载子应用。后端仍需对业务 API 独立鉴权。

## 增加子应用

以 `apps/workspace` 为模板创建新的 Vue 3 应用，使用 `@microsh/contracts` 和 `@microsh/micro-runtime` 实现生命周期与主应用通信。为它分配唯一的 `name`、`routeBase`、开发端口和生产静态版本路径；把相同信息加入 `apps.dev.json`、`apps.json`，并在 Nginx 中新增该版本路径的静态映射。子应用自身路由使用分配到的 `routeBase`，构建时的 `APP_BASE` 与清单 `entry` 保持一致。主应用会按清单自动建立导航与路由，无需为每个应用再写一套挂载代码。

## 私有包发布

目前的两个 `@microsh` 包已具备独立构建和打包元数据，还没有发布。先用你的 npm 账号登录组织仓库，并确认账号有 `@microsh` 包的发布权限，然后分别构建、检查包内容和发布：

```bash
npm login --scope=@microsh --registry=https://registry.npmjs.org/
pnpm build:packages
pnpm --filter @microsh/contracts pack
pnpm --filter @microsh/micro-runtime pack
pnpm --filter @microsh/contracts publish --registry=https://registry.npmjs.org/
pnpm --filter @microsh/micro-runtime publish --registry=https://registry.npmjs.org/
```

发布到公开或私有范围由 `@microsh` 组织权限和发布参数决定；若使用公开 scoped 包，发布命令增加 `--access public`。未来将应用中的 `workspace:^` 改成已发布的版本范围即可在独立仓库里复用这些包。发布前对 RC 版 qiankun 做生产环境兼容性验证；当前锁定的是 qiankun 3 RC 版本。
