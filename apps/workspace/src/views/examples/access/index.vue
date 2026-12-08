<script setup lang="ts">
import { computed, inject, ref, type InjectionKey } from 'vue'
import { storeToRefs } from 'pinia'
import { RouterLink } from 'vue-router'
import { canVisit, hostBridgeKey, type HostBridge } from '@microsh/core'
import { ElButton, ElInput, ElTag, usePermission } from '@microsh/ui'
import DemoPage from '@/components/DemoPage.vue'
import { localMenu } from '@/local-menu'
import { workspacePages } from '@/page-routes'
import { useWorkspaceStore } from '@/stores/workspace'

const bridge = inject(hostBridgeKey as InjectionKey<HostBridge>)!
const store = useWorkspaceStore()
const { access } = storeToRefs(store)
const { checkPermi, checkRole } = usePermission()
const examplePermission = 'microsh:workspace:action'
const permissionInput = ref(examplePermission)
const routeInput = ref('/components/icons')
const routeSearch = ref('')
const showDenied = ref(true)

/** 菜单是子应用的展示配置；实际页面清单由 views 自动发现。 */
const titles = new Map(localMenu.flatMap((group) => group.children.map((item) => [item.path, item.title])))
const routeRows = computed(() =>
  workspacePages
    .map((page) => {
      const samplePath = page.path.replace(/:[^/]+/g, '42')
      return {
        path: page.path,
        samplePath,
        title: titles.get(page.path) || (page.path === '/overview' ? '概览' : page.path),
        menu: titles.has(page.path) || page.path === '/overview',
        allowed: canVisit(access.value, `${bridge.routeBase}${samplePath}`)
      }
    })
    .sort((first, second) => first.path.localeCompare(second.path, 'zh-CN'))
)
const visibleRows = computed(() =>
  routeRows.value.filter(
    (row) =>
      (showDenied.value || row.allowed) &&
      (!routeSearch.value ||
        `${row.title} ${row.path}`.toLowerCase().includes(routeSearch.value.trim().toLowerCase()))
  )
)
const allowedCount = computed(() => routeRows.value.filter((row) => row.allowed).length)
const menuCount = computed(() => routeRows.value.filter((row) => row.menu && row.allowed).length)
const checkedPermission = computed(() => checkPermi(permissionInput.value.trim()))
const checkedRoute = computed(() => {
  const path = routeInput.value.trim()
  if (!path.startsWith('/') || path.startsWith('//')) return null
  return routeRows.value.some((row) => row.samplePath === path) && canVisit(access.value, `${bridge.routeBase}${path}`)
})

function refreshAccess() {
  store.setAccess(bridge.getAccess())
}

const usage = `// 子应用入口安装指令，权限始终来自主应用
installUiDirectives(app, () => bridge.getAccess())

// 页面内判断：数组任意一项命中即可通过
const { checkPermi, checkRole } = usePermission()
checkPermi(['microsh:workspace:action'])
checkRole(['admin'])

// 模板内直接控制按钮；复杂条件可用 checkPermi 配合 v-if
<ElButton v-hasPermi="['microsh:workspace:action']">授权操作</ElButton>
<ElButton v-hasRole="['admin']">管理员操作</ElButton>

// 主应用授权 + 子应用本地页面同时存在，才允许进入
const localPageExists = workspacePages.some(page => page.path === '/components/icons')
const allowed = localPageExists && bridge.canVisit('/workspace/components/icons')`
</script>

<template>
  <DemoPage
    title="前端权限"
    description="现场查看当前账号的角色、按钮权限，以及子应用本地页面与主应用授权的交集。"
    :code="usage"
  >
    <div class="access-summary">
      <div><strong>{{ access.roles.length }}</strong><span>当前角色</span></div>
      <div><strong>{{ access.permissions.length }}</strong><span>权限字符</span></div>
      <div><strong>{{ allowedCount }} / {{ routeRows.length }}</strong><span>可访问页面</span></div>
      <div><strong>{{ menuCount }}</strong><span>可见本地菜单</span></div>
    </div>

    <div class="demo-grid access-sections">
      <section class="demo-panel">
        <h3>角色与权限快照</h3>
        <p class="demo-muted">登录后由主应用从若依接口获取，子应用只通过 HostBridge 读取。</p>
        <div class="access-chip-list">
          <ElTag v-for="role in access.roles" :key="role" type="primary" effect="plain">{{ role }}</ElTag>
          <span v-if="!access.roles.length" class="demo-muted">暂无角色</span>
        </div>
        <div class="access-chip-list">
          <ElTag v-for="item in access.permissions" :key="item" type="info" effect="plain">{{ item }}</ElTag>
          <span v-if="!access.permissions.length" class="demo-muted">暂无按钮权限</span>
        </div>
        <ElButton size="small" @click="refreshAccess">重新读取权限快照</ElButton>
      </section>

      <section class="demo-panel">
        <h3>按钮与角色控制</h3>
        <p class="demo-muted">下方按钮使用当前真实账号权限，不注入模拟管理员权限。</p>
        <div class="demo-row access-action-row">
          <ElButton v-hasPermi="[examplePermission]" type="primary">授权后显示</ElButton>
          <ElButton :disabled="!checkPermi([examplePermission])">无权限时禁用</ElButton>
          <ElButton v-hasRole="['admin']" plain>管理员可见</ElButton>
        </div>
        <div class="access-check-row">
          <ElInput v-model="permissionInput" placeholder="输入权限字符，如 system:user:add" clearable />
          <ElTag :type="checkedPermission ? 'success' : 'danger'" effect="plain">{{ checkedPermission ? '允许' : '拒绝' }}</ElTag>
        </div>
        <p class="demo-muted">checkRole(['admin'])：{{ checkRole(['admin']) ? '允许' : '拒绝' }}。权限字符数组采用“任意命中”规则。</p>
      </section>
    </div>

    <section class="demo-panel access-route-panel">
      <div class="access-route-head">
        <div>
          <h3>页面路由矩阵</h3>
          <p class="demo-muted">本地 views 生成页面；若依菜单表及角色授权决定能否访问。隐藏菜单的详情页仍可单独授权。</p>
        </div>
        <div class="demo-row">
          <ElInput v-model="routeSearch" placeholder="搜索页面或路径" clearable />
          <label class="access-toggle"><input v-model="showDenied" type="checkbox" /> 显示未授权</label>
        </div>
      </div>
      <div class="access-route-list">
        <div v-for="row in visibleRows" :key="row.path" class="access-route-row">
          <div><strong>{{ row.title }}</strong><code>{{ row.path }}</code></div>
          <ElTag :type="row.menu ? 'primary' : 'info'" effect="plain">{{ row.menu ? '本地菜单' : '独立页面' }}</ElTag>
          <ElTag :type="row.allowed ? 'success' : 'danger'" effect="plain">{{ row.allowed ? '已授权' : '未授权' }}</ElTag>
          <RouterLink v-if="row.allowed" :to="row.samplePath">打开</RouterLink>
          <span v-else class="demo-muted">不可进入</span>
        </div>
        <p v-if="!visibleRows.length" class="demo-muted">没有匹配的路由。</p>
      </div>
    </section>

    <section class="demo-panel access-route-panel">
      <h3>指定路径检查</h3>
      <div class="demo-row access-check-row">
        <ElInput v-model="routeInput" placeholder="例如 /components/icons" clearable />
        <ElTag :type="checkedRoute === null ? 'info' : checkedRoute ? 'success' : 'danger'">
          {{ checkedRoute === null ? '请输入子应用路径' : checkedRoute ? '可访问' : '无页面或未授权' }}
        </ElTag>
      </div>
      <p class="demo-muted">这里只检查页面是否存在及当前账号能否访问；实际跳转仍由子应用路由守卫和主应用共同拦截。</p>
    </section>
    <template #notes>按钮指令仅决定界面显示。新增、修改、删除等接口必须继续由后端按相同权限字符校验。</template>
  </DemoPage>
</template>
