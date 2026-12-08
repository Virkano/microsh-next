<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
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
import { useCrudEditor } from '@/composables/crud/useCrudEditor'
import { dictModule } from './module'
import { useRoute, useRouter } from 'vue-router'
import { dictDataModule } from './data-module'
import type { AdminRow } from '@/composables/crud/tree'
import { refreshRecordCache } from '@/api/crud'
import { errorMessage } from '@/composables/crud/errors'
import { ElMessage } from '@microsh/ui'
import DictDialog from './components/dict-dialog.vue'
import { invalidateDictOptions, loadDictOptions } from '@/composables/useDictOptions'

// 字典类型与字典数据共用一个页面，切换状态由 URL 保存。
const route = useRoute()
const router = useRouter()
const selectedDict = ref(typeof route.query.dictType === 'string' ? route.query.dictType : '')
const selectedDictName = ref(
  typeof route.query.dictName === 'string' ? route.query.dictName : selectedDict.value
)
const dictMode = ref(Boolean(selectedDict.value))
const module = computed(() => (dictMode.value ? dictDataModule : dictModule))
const { checkPermi } = usePermission()
const can = (action: string) => checkPermi([`${module.value.permission}:${action}`])
const context = {
  module,
  can,
  requestParams: (params: Record<string, unknown>) => {
    if (dictMode.value) params.dictType = selectedDict.value
  }
}
const list = useCrudTable(context)
const editor = useCrudEditor(
  { ...context, load: list.load, error: list.error },
  {
    reset(form) {
      if (dictMode.value) form.dictType = selectedDict.value
    },
    preparePayload(payload) {
      if (dictMode.value) payload.dictType = selectedDict.value
    },
    async changed() {
      await reloadDictOptions()
    }
  }
)
watch(
  () => route.query.dictType,
  (value) => {
    const type = typeof value === 'string' ? value : ''
    if (type === selectedDict.value && dictMode.value === Boolean(type)) return
    selectedDict.value = type
    selectedDictName.value = typeof route.query.dictName === 'string' ? route.query.dictName : type
    dictMode.value = Boolean(type)
    list.searchForm.value = {}
    void list.table.reset()
  }
)
function showDict(row: AdminRow) {
  void router.push({
    path: route.path,
    query: {
      dictType: String(row.dictType),
      dictName: String(row.dictName || row.dictType)
    }
  })
}
function leaveDict() {
  void router.push({ path: route.path })
}
onMounted(() => {
  void editor.loadOptions()
  void list.load()
})
async function reloadDictOptions() {
  invalidateDictOptions()
  try {
    await loadDictOptions(
      module.value.fields.flatMap((field) => (field.dictType ? [field.dictType] : []))
    )
  } catch (cause) {
    ElMessage.error(`字典数据加载失败：${errorMessage(cause)}`)
  }
}
async function refreshCache() {
  try {
    await refreshRecordCache(module.value.api)
    await reloadDictOptions()
    ElMessage.success('缓存已刷新')
  } catch (cause) {
    ElMessage.error(errorMessage(cause))
  }
}
async function bulkRemove() {
  if (await list.bulkRemove()) await reloadDictOptions()
}

const state = reactive({
  module,
  dictMode,
  selectedDict,
  ...list,
  editor,
  add: editor.add,
  edit: editor.edit,
  remove: editor.remove,
  bulkRemove,
  selectedDictName,
  showDict,
  leaveDict,
  refreshCache
})

/** 字典回显样式只接受组件库支持的语义颜色。 */
function dictTagType(value: unknown): 'success' | 'info' | 'warning' | 'danger' | undefined {
  return ['success', 'info', 'warning', 'danger'].includes(String(value))
    ? (value as 'success' | 'info' | 'warning' | 'danger')
    : undefined
}
</script>

<template>
  <div class="admin-page">
    <div class="admin-page__content">
      <ArtSearchBar
        :key="String(state.dictMode)"
        v-show="state.showSearchBar"
        v-model="state.searchForm"
        :items="state.searchItems"
        :loading="state.loading"
        :span="6"
        @search="state.handleSearch"
        @reset="state.resetSearch"
      />
      <ArtPageCard
        :title="state.module.title + (state.dictMode ? ' · ' + state.selectedDictName : '')"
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
            <ElButton v-if="state.dictMode" @click="state.leaveDict">返回字典类型</ElButton>
            <ElTag v-if="state.dictMode" class="admin-dict-type" effect="plain">
              {{ state.selectedDict }}
            </ElTag>
            <ElButton
              v-if="!state.dictMode"
              v-hasPermi="[`${state.module.permission}:remove`]"
              @click="state.refreshCache"
            >
              刷新缓存
            </ElButton>
            <ElButton
              v-hasPermi="[`${state.module.permission}:add`]"
              type="primary"
              @click="state.add()"
            >
              {{ state.dictMode ? '新增字典数据' : '新增字典类型' }}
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
          :key="String(state.dictMode)"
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
          <template #dictName="{ row }">{{ state.textValue(row, 'dictName') }}</template>
          <template #dictType="{ row }">
            <button
              type="button"
              class="admin-text-link"
              :aria-label="'查看' + row.dictName + '的数据'"
              @click="state.showDict(row)"
            >
              {{ state.textValue(row, 'dictType') }}
            </button>
          </template>
          <template #dictLabel="{ row }">
            <ElTag :type="dictTagType(row.listClass)" size="small" effect="plain">
              {{ state.textValue(row, 'dictLabel') }}
            </ElTag>
          </template>
          <template #dictValue="{ row }">{{ state.textValue(row, 'dictValue') }}</template>
          <template #dictSort="{ row }">{{ state.textValue(row, 'dictSort') }}</template>
          <template #isDefault="{ row }">
            <ElTag :type="row.isDefault === 'Y' ? 'primary' : 'info'" effect="plain" size="small">
              {{ state.textValue(row, 'isDefault') }}
            </ElTag>
          </template>
          <template #status="{ row }">
            <ElTag :type="row.status === '0' ? 'success' : 'danger'" size="small">
              {{ state.textValue(row, 'status') }}
            </ElTag>
          </template>
          <template #createTime="{ row }">{{ state.textValue(row, 'createTime') }}</template>
          <template #operation="{ row }">
            <div class="admin-row-actions">
              <ArtButtonTable
                v-if="!state.dictMode"
                type="view"
                label="字典数据项"
                @click="state.showDict(row)"
              />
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
    <DictDialog :editor="editor" :dict-mode="state.dictMode" />
  </div>
</template>
