# 页面、菜单与按钮权限

权限数据只有一个来源：主应用登录后从若依接口读取当前用户和角色，生成 `AccessSnapshot`。子应用通过 `HostBridge` 接收快照，不维护第二套用户权限，也不在本地写“允许访问哪些角色”的表。

## 权限从哪里来

| 层级 | 数据/判断 | 负责的代码 |
| --- | --- | --- |
| 角色与按钮权限 | `getInfo` 返回的 `roles`、`permissions` | 主应用会话；`@microsh/ui` 的 `usePermission`、`v-hasPermi`、`v-hasRole` |
| 页面授权 | 若依 `getRouters` 与本地 `views` 自动生成页面的交集 | 主应用访问快照、主子应用路由守卫 |
| 子应用菜单展示 | `apps/workspace/src/local-menu.ts` 的标题、图标、排序，再按 `bridge.canVisit` 过滤 | 子应用 `App.vue` |
| 业务接口 | 后端按 token 和权限字符校验 | 若依服务端 |

完整链路：若依角色管理勾选菜单/按钮 → 用户重新登录或刷新后重新获取 `getInfo` 和 `getRouters` → 主应用更新 `AccessSnapshot` → 子应用菜单、路由与按钮使用同一快照。菜单隐藏不等于路由授权；详情页可在菜单中隐藏，但仍需若依授予该页面路由。

## 页面与菜单

在子应用创建 `src/views/examples/report/index.vue`，文件路由生成 `/examples/report`。若要出现在子应用侧栏，再在 `src/local-menu.ts` 添加标题、图标与排序。最后在若依菜单表配置完整路径 `/workspace/examples/report` 并给角色授权。主应用无需增加子应用页面的本地路由。

`local-menu.ts` 是展示清单，`views` 是页面实现，若依表是访问授权。三者缺一时分别表现为：页面存在但不显示菜单、页面不存在进入 404、角色未授权进入 403。子应用的路由守卫和主应用的路由守卫都检查 `bridge.canVisit`；直接访问子应用 3001 端口会回跳主应用，不创建全权限的本地会话。

可以打开子应用的“功能示例 → 前端权限”，查看当前角色、权限字符、全部本地页面及授权结果。开发环境侧栏的“本地路由”入口也能查看自动发现的路径；`VITE_SHOW_LOCAL_ROUTES` 控制该入口是否显示，不影响权限。

## 按钮指令和程序化判断

主应用与子应用在自己的 Vue 实例上调用 `installUiDirectives(app, getAccess)`。子应用已经在 `src/main.ts` 通过 `() => bridge.getAccess()` 安装；业务页面可以直接使用：

```vue
<script setup lang="ts">
import { usePermission } from '@microsh/ui'

const { checkPermi, checkRole } = usePermission()
const canEdit = (row: { locked: boolean }) =>
  !row.locked && checkPermi(['system:user:edit'])
</script>

<template>
  <ElButton v-hasPermi="['system:user:add']">新增用户</ElButton>
  <ElButton v-hasRole="['admin']">管理员操作</ElButton>
  <ElButton v-if="canEdit(row)">编辑</ElButton>
  <ElButton :disabled="!checkPermi(['system:user:remove'])">删除</ElButton>
</template>
```

`v-hasPermi`、`v-hasRole` 接受单个字符串或非空数组；数组中**任意一项**命中即可显示。权限 `*:*:*` 和角色 `admin` 分别拥有对应层级的全部权限。空规则会隐藏元素。指令在权限变化时重新判断，并保留原 DOM 以便恢复。对没有单一根元素的组件，放在原生容器上或使用 `v-if="checkPermi(...)"`。

只需要灰置按钮时使用 `:disabled="!checkPermi(...)"`。需与行状态、表单状态组合时使用 `checkPermi` / `checkRole`。按钮权限字符应与若依按钮菜单的 `perms` 一致。界面隐藏仅改善操作体验，业务接口必须继续由后端鉴权。

## 排查

1. 进入“前端权限”页确认当前角色与权限字符。没有权限字符时，检查若依角色是否勾选对应按钮，以及 `getInfo` 响应。
2. 在路由矩阵中搜索页面。页面不在清单中，检查 `views/**/index.vue` 命名；页面存在但未授权，检查若依菜单路径和角色菜单。
3. 页面已授权却没有侧栏项，检查子应用 `local-menu.ts`。详情页等独立页面可以不配置侧栏项。
4. 修改若依角色后刷新或重新登录，确认主应用重新拉取权限。子应用不会从本地缓存独立恢复旧权限。

相关文档：[文件路由](file-based-routing.md)、[组件中心](component-center.md)、[HTTP 请求包](http-client.md)。
