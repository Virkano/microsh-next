<script setup lang="ts">
import { computed, inject, ref, watch, type InjectionKey } from 'vue'
import { storeToRefs } from 'pinia'
import { defaultSystemSettings } from '@microsh/core'
import { hostBridgeKey, type HostBridge } from '@microsh/core'
import {
  ArtPageCard,
  ArtSearchBar,
  ArtStatCard,
  ArtTable,
  ArtTableHeader,
  ElButton,
  ElTag,
  usePermission,
  House,
  Menu,
  UserFilled,
  type ArtTableColumn,
  type ArtTableOptions
} from '@microsh/ui'
import { useWorkspaceStore } from '@/stores/workspace'

const bridge = inject(hostBridgeKey as InjectionKey<HostBridge>)!
const workspaceStore = useWorkspaceStore()
const { access } = storeToRefs(workspaceStore)
const query = ref<Record<string, unknown>>({})
const page = ref(1)
const pageSize = ref<number>(defaultSystemSettings.table.pageSize)
const canSeeDetail = bridge.canVisit(`${bridge.routeBase}/detail/42`)
const { checkPermi } = usePermission()
const canUseAction = computed(() => checkPermi(['microsh:workspace:action']))
const rows = computed(() =>
  access.value.routes
    .filter(
      (route) =>
        !query.value.term ||
        route.title.includes(String(query.value.term)) ||
        route.path.includes(String(query.value.term))
    )
    .map((route) => ({
      title: route.title,
      path: route.path,
      type: route.menu ? '菜单路由' : '隐藏路由'
    }))
)
const visibleRows = computed(() =>
  rows.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value)
)
watch(
  query,
  () => {
    page.value = 1
  },
  { deep: true }
)
const columns = ref<ArtTableColumn[]>([
  { prop: 'title', label: '页面' },
  { prop: 'path', label: '主应用路由' },
  { prop: 'type', label: '类型', width: 120 }
])
const tableOptions = ref<ArtTableOptions>({
  size: defaultSystemSettings.table.size,
  stripe: defaultSystemSettings.table.stripe,
  border: defaultSystemSettings.table.border,
  headerBackground: defaultSystemSettings.table.headerBackground
})
const showSearchBar = ref(defaultSystemSettings.display.showListSearch)
function refreshData() {
  workspaceStore.setAccess(bridge.getAccess())
}
function changePageSize(value: number) {
  pageSize.value = value
  page.value = 1
}
</script>

<template>
  <div class="workspace-dashboard">
    <div class="workspace-stats">
      <ArtStatCard
        title="可访问页面"
        :value="access.routes.length"
        description="由若依角色菜单决定"
        :icon="House"
      />
      <ArtStatCard
        title="可见菜单"
        :value="access.routes.filter((route) => route.menu).length"
        description="主应用统一渲染"
        :icon="Menu"
      />
      <ArtStatCard
        title="当前角色"
        :value="access.roles[0] || 'local'"
        description="权限由主应用传入"
        :icon="UserFilled"
      />
    </div>
    <ArtSearchBar
      v-show="showSearchBar"
      v-model="query"
      :items="[{ key: 'term', label: '路由', type: 'input', placeholder: '搜索页面或路径' }]"
      :show-expand="false"
      @reset="query = {}"
    />
    <ArtPageCard title="我的页面" description="若依角色已授权的路由" class="art-table-card">
      <ArtTableHeader
        v-model:columns="columns"
        v-model:options="tableOptions"
        v-model:show-search-bar="showSearchBar"
        storage-key="workspace-overview"
        @refresh="refreshData"
      >
        <template #left>
          <ElButton v-if="canUseAction" type="primary" plain>授权操作示例</ElButton>
          <ElTag v-else type="info">只读权限</ElTag>
        </template>
      </ArtTableHeader>
      <ArtTable
        :data="visibleRows"
        :columns="columns"
        :options="tableOptions"
        :pagination="{ current: page, size: pageSize, total: rows.length }"
        @pagination:current-change="page = $event"
        @pagination:size-change="changePageSize"
      >
        <template #type="{ value }">
          <ElTag :type="value === '菜单路由' ? 'primary' : 'info'" effect="plain">
            {{ value }}
          </ElTag>
        </template>
      </ArtTable>
    </ArtPageCard>
    <ArtPageCard
      v-if="canSeeDetail"
      title="深层路由"
      description="从子应用打开详情，主应用仍会核准路径"
    >
      <RouterLink class="workspace-detail-link" to="/detail/42">打开详情示例 →</RouterLink>
    </ArtPageCard>
  </div>
</template>
