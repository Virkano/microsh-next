<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue'
import {
  usePermission,
  ArtPageCard,
  ArtSearchBar,
  ArtTable,
  ArtTableHeader,
  ArtButtonTable,
  ElButton,
  ElTag,
  ArtButtonMore
} from '@microsh/ui'
import { useCrudTable } from '@/composables/crud/useCrudTable'
import { useRoleEditor } from './useRoleEditor'
import { roleModule } from './module'
import type { ArtMoreAction } from '@microsh/ui'
import type { AdminRow } from '@/composables/crud/tree'
import { changeRecordStatus } from '@/api/crud'
import { errorMessage } from '@/composables/crud/errors'
import { ElMessage } from '@microsh/ui'
import RoleDialog from './components/role-dialog.vue'

// 页面直接组合通用表格和编辑状态；模块配置与专属操作留在本目录。
const module = computed(() => roleModule)
const { checkPermi } = usePermission()
const can = (action: string) => checkPermi([`${module.value.permission}:${action}`])
const context = { module, can }
const list = useCrudTable(context)
const editor = useRoleEditor({ ...context, load: list.load, error: list.error })
onMounted(() => {
  void editor.loadOptions()
  void list.load()
})
async function changeStatus(row: AdminRow) {
  const status = row.status === '0' ? '1' : '0'
  try {
    await changeRecordStatus(module.value.api, module.value.id, row[module.value.id], status)
    ElMessage.success('状态已更新')
    await list.load()
  } catch (cause) {
    ElMessage.error(errorMessage(cause))
  }
}
function moreActions(row: AdminRow): ArtMoreAction[] {
  return can('edit') ? [{ key: 'status', label: row.status === '0' ? '停用' : '启用' }] : []
}
function onMore(action: ArtMoreAction, row: AdminRow) {
  if (action.key === 'status') void changeStatus(row)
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
          <template #left>
            <ElButton
              v-hasPermi="[`${state.module.permission}:add`]"
              type="primary"
              @click="state.add()"
            >
              新增角色
            </ElButton>
            <ElButton
              v-if="state.selectedRows.length"
              v-hasPermi="[`${state.module.permission}:remove`]"
              type="danger"
              plain
              @click="state.bulkRemove"
            >
              批量删除 ({{ state.selectedRows.length }})
            </ElButton>
          </template>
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
          <template #roleName="{ row }">{{ state.textValue(row, 'roleName') }}</template>
          <template #roleKey="{ row }">{{ state.textValue(row, 'roleKey') }}</template>
          <template #roleSort="{ row }">{{ state.textValue(row, 'roleSort') }}</template>
          <template #status="{ row }">
            <ElTag :type="row.status === '0' ? 'success' : 'danger'" size="small">
              {{ state.textValue(row, 'status') }}
            </ElTag>
          </template>
          <template #createTime="{ row }">{{ state.textValue(row, 'createTime') }}</template>
          <template #operation="{ row }">
            <div class="admin-row-actions">
              <span v-hasPermi="[`${state.module.permission}:edit`]">
                <ArtButtonTable type="edit" @click="state.edit(row)" />
              </span>
              <span v-hasPermi="[`${state.module.permission}:remove`]">
                <ArtButtonTable type="delete" @click="state.remove(row)" />
              </span>
              <ArtButtonMore
                :actions="state.moreActions(row)"
                @select="state.onMore($event, row)"
              />
            </div>
          </template>
        </ArtTable>
      </ArtPageCard>
    </div>
    <RoleDialog :editor="editor" />
  </div>
</template>
