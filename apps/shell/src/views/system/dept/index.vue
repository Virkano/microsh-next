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
  ElTag
} from '@microsh/ui'
import { useCrudTable } from '@/composables/crud/useCrudTable'
import { useDeptEditor } from './useDeptEditor'
import { deptModule } from './module'

import DeptDialog from './components/dept-dialog.vue'

// 页面直接组合通用表格和编辑状态；模块配置与专属操作留在本目录。
const module = computed(() => deptModule)
const { checkPermi } = usePermission()
const can = (action: string) => checkPermi([`${module.value.permission}:${action}`])
const context = { module, can }
const list = useCrudTable(context)
const editor = useDeptEditor({ ...context, load: list.load, error: list.error })
onMounted(() => {
  void editor.loadOptions()
  void list.load()
})

const state = reactive({
  module,
  ...list,
  editor,
  add: editor.add,
  edit: editor.edit,
  remove: editor.remove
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
              新增部门
            </ElButton>
            <ElButton v-if="!state.treeFilterActive" @click="state.toggleTree">
              {{ state.expandAll ? '收起' : '展开' }}全部
            </ElButton>
          </template>
        </ArtTableHeader>
        <ArtTable
          :key="String(state.expandAll) + String(state.treeFilterActive)"
          :data="state.tableRows"
          :columns="state.columnChecks"
          :loading="state.loading"
          :row-key="state.module.id"
          :default-expand-all="state.expandAll || state.treeFilterActive"
          :tree-props="{ children: 'children' }"
          :options="state.tableOptions"
          @sort-change="state.handleSort"
          @selection-change="state.selectedRows = $event"
        >
          <template #deptName="{ row }">{{ state.textValue(row, 'deptName') }}</template>
          <template #parentName="{ row }">{{ state.textValue(row, 'parentName') }}</template>
          <template #orderNum="{ row }">{{ state.textValue(row, 'orderNum') }}</template>
          <template #leader="{ row }">{{ state.textValue(row, 'leader') }}</template>
          <template #phone="{ row }">{{ state.textValue(row, 'phone') }}</template>
          <template #status="{ row }">
            <ElTag :type="row.status === '0' ? 'success' : 'danger'" size="small">
              {{ state.textValue(row, 'status') }}
            </ElTag>
          </template>
          <template #createTime="{ row }">{{ state.textValue(row, 'createTime') }}</template>
          <template #operation="{ row }">
            <div class="admin-row-actions">
              <span v-hasPermi="[`${state.module.permission}:add`]">
                <ArtButtonTable type="add" label="新增下级" @click="state.add(row)" />
              </span>
              <span v-hasPermi="[`${state.module.permission}:edit`]">
                <ArtButtonTable type="edit" @click="state.edit(row)" />
              </span>
              <span v-hasPermi="[`${state.module.permission}:remove`]">
                <ArtButtonTable type="delete" @click="state.remove(row)" />
              </span>
            </div>
          </template>
        </ArtTable>
      </ArtPageCard>
    </div>
    <DeptDialog :editor="editor" />
  </div>
</template>
