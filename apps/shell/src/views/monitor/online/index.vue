<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue'
import {
  usePermission,
  ArtPageCard,
  ArtSearchBar,
  ArtTable,
  ArtTableHeader,
  ArtButtonMore
} from '@microsh/ui'
import { useCrudTable } from '@/composables/crud/useCrudTable'
import { useCrudEditor } from '@/composables/crud/useCrudEditor'
import { onlineModule } from './module'
import type { ArtMoreAction } from '@microsh/ui'
import type { AdminRow } from '@/composables/crud/tree'
import { forceLogout } from './useOnlineActions'

// 页面直接组合通用表格和编辑状态；模块配置与专属操作留在本目录。
const module = computed(() => onlineModule)
const { checkPermi } = usePermission()
const can = (action: string) => checkPermi([`${module.value.permission}:${action}`])
const context = { module, can }
const list = useCrudTable(context)
const editor = useCrudEditor({ ...context, load: list.load, error: list.error })
onMounted(() => {
  void editor.loadOptions()
  void list.load()
})
function moreActions(row: AdminRow): ArtMoreAction[] {
  return row.tokenId && can('forceLogout')
    ? [{ key: 'forceLogout', label: '强制下线', danger: true }]
    : []
}
function onMore(action: ArtMoreAction, row: AdminRow) {
  if (action.key === 'forceLogout') void forceLogout(row, list.load)
}

const state = reactive({
  module,
  ...list,
  editor,
  add: editor.add,
  edit: editor.edit,
  remove: editor.remove,
  moreActions,
  onMore
})
</script>

<template>
  <div class="admin-page">
    <div class="admin-page__content">
      <ArtSearchBar
        v-show="state.showSearchBar"
        v-model="state.searchForm"
        :items="state.searchItems"
        :loading="state.loading"
        :span="6"
        @search="state.handleSearch"
        @reset="state.resetSearch"
      />
      <ArtPageCard
        :title="state.module.title"
        :description="state.module.description"
        class="art-table-card"
      >
        <p v-if="state.error" class="admin-error" role="alert">{{ state.error }}</p>
        <ArtTableHeader
          v-model:columns="state.columnChecks"
          v-model:options="state.tableOptions"
          v-model:show-search-bar="state.showSearchBar"
          :storage-key="'admin-list-v3:' + state.activeModuleKey"
          :loading="state.loading"
          @refresh="state.load"
        >
          <template #left></template>
        </ArtTableHeader>
        <ArtTable
          :data="state.tableRows"
          :columns="state.columnChecks"
          :loading="state.loading"
          :pagination="state.pagination"
          :row-key="state.module.id"
          :options="state.tableOptions"
          @pagination:current-change="state.table.setPage"
          @pagination:size-change="state.table.setSize"
          @sort-change="state.handleSort"
          @selection-change="state.selectedRows = $event"
        >
          <template #userName="{ row }">{{ state.textValue(row, 'userName') }}</template>
          <template #ipaddr="{ row }">{{ state.textValue(row, 'ipaddr') }}</template>
          <template #loginLocation="{ row }">{{ state.textValue(row, 'loginLocation') }}</template>
          <template #browser="{ row }">{{ state.textValue(row, 'browser') }}</template>
          <template #loginTime="{ row }">{{ state.textValue(row, 'loginTime') }}</template>
          <template #operation="{ row }">
            <div class="admin-row-actions">
              <ArtButtonMore
                :actions="state.moreActions(row)"
                @select="state.onMore($event, row)"
              />
            </div>
          </template>
        </ArtTable>
      </ArtPageCard>
    </div>
  </div>
</template>
