<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import {
  usePermission,
  ArtPageCard,
  ArtSearchBar,
  ArtTable,
  ArtTableHeader,
  ArtButtonTable,
  ElButton,
  ElTag,
  ArtTreePanel,
  ArtButtonMore
} from '@microsh/ui'
import { useCrudTable } from '@/composables/crud/useCrudTable'
import { useUserEditor } from './useUserEditor'
import { userModule } from './module'
import type { AdminRow } from '@/composables/crud/tree'
import { resetUserPassword } from './useUserActions'
import type { ArtMoreAction } from '@microsh/ui'
import { changeRecordStatus } from '@/api/crud'
import { errorMessage } from '@/composables/crud/errors'
import { ElMessage } from '@microsh/ui'
import UserDialog from './components/user-dialog.vue'

// 页面直接组合通用表格和编辑状态；模块配置与专属操作留在本目录。
const module = computed(() => userModule)
const selectedDeptId = ref<number | null>(null)
const { checkPermi } = usePermission()
const can = (action: string) => checkPermi([`${module.value.permission}:${action}`])
const context = {
  module,
  can,
  requestParams: (params: Record<string, unknown>) => {
    if (selectedDeptId.value !== null) params.deptId = selectedDeptId.value
  }
}
const list = useCrudTable(context)
const editor = useUserEditor({ ...context, load: list.load, error: list.error })
onMounted(() => {
  void editor.loadOptions()
  void list.load()
})
const selectedDeptName = ref('')
function selectDept(row: AdminRow) {
  selectedDeptId.value = Number(row.deptId)
  selectedDeptName.value = String(row.deptName)
  void list.table.search(list.paramsForSearch(list.searchForm.value))
}
function clearDept() {
  selectedDeptId.value = null
  selectedDeptName.value = ''
  void list.table.search(list.paramsForSearch(list.searchForm.value))
}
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
  if (!can('edit')) return []
  return [
    { key: 'resetPassword', label: '重置密码' },
    { key: 'status', label: row.status === '0' ? '停用' : '启用' }
  ]
}
function onMore(action: ArtMoreAction, row: AdminRow) {
  if (action.key === 'resetPassword') void resetUserPassword(row)
  if (action.key === 'status') void changeStatus(row)
}

const state = reactive({
  module,
  ...list,
  editor,
  add: editor.add,
  edit: editor.edit,
  remove: editor.remove,
  deptTree: editor.deptTree,
  selectedDeptName,
  selectDept,
  clearDept,
  moreActions,
  onMore
})
</script>

<template>
  <div class="admin-page admin-page--with-dept">
    <ArtTreePanel
      class="admin-dept-panel"
      title="部门结构"
      :data="state.deptTree"
      :selected-label="state.selectedDeptName"
      @select="state.selectDept"
      @clear="state.clearDept"
    />
    <div class="admin-page__content">
      <ArtSearchBar
        v-show="state.showSearchBar"
        v-model="state.searchForm"
        :items="state.searchItems"
        :loading="state.loading"
        :span="12"
        :collapsed-count="3"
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
              新增用户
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
            <ElTag v-if="state.selectedDeptName" closable @close="state.clearDept">
              {{ state.selectedDeptName }}
            </ElTag>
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
          <template #userName="{ row }">{{ state.textValue(row, 'userName') }}</template>
          <template #nickName="{ row }">{{ state.textValue(row, 'nickName') }}</template>
          <template #deptName="{ row }">{{ state.textValue(row, 'deptName') }}</template>
          <template #phonenumber="{ row }">{{ state.textValue(row, 'phonenumber') }}</template>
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
    <UserDialog :editor="editor" />
  </div>
</template>
