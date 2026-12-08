<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { ElEmpty, ElLoading, ElPagination, ElTable, ElTableColumn } from 'element-plus'
import { defaultSystemSettings } from '@microsh/core'
import type { ArtTableProps } from './ArtTable.types'

/** 参考 art-pro 的表格接口，保持与主应用状态管理解耦。 */
const props = withDefaults(defineProps<ArtTableProps>(), {
  data: undefined,
  rows: undefined,
  loading: false,
  pageSizes: () => [...defaultSystemSettings.table.pageSizes],
  paginationAlign: defaultSystemSettings.table.paginationAlign,
  emptyText: defaultSystemSettings.table.emptyText
})
const emit = defineEmits<{
  'pagination:current-change': [page: number]
  'pagination:size-change': [size: number]
  'selection-change': [rows: Record<string, unknown>[]]
  'sort-change': [sort: { prop: string; order: 'ascending' | 'descending' | null }]
}>()
const tableRef = ref<InstanceType<typeof ElTable> | null>(null)
const vLoading = ElLoading.directive
const width = ref(typeof window === 'undefined' ? 1440 : window.innerWidth)
const tableData = computed(() => props.data || props.rows || [])
const visibleColumns = computed(() => props.columns.filter((col) => col.visible !== false))
const pageLayout = computed(() =>
  width.value < 640
    ? 'prev, pager, next, sizes, total'
    : width.value < 1024
      ? 'total, prev, pager, next, sizes'
      : 'total, prev, pager, next, sizes, jumper'
)
const headerStyle = computed(() => ({
  background: props.options?.headerBackground
    ? 'var(--el-fill-color-light)'
    : 'var(--default-box-color)'
}))
function onResize() {
  width.value = window.innerWidth
}
function handlePage(page: number) {
  tableRef.value?.setScrollTop(0)
  emit('pagination:current-change', page)
}
onMounted(() => window.addEventListener('resize', onResize))
onUnmounted(() => window.removeEventListener('resize', onResize))
defineExpose({ elTableRef: tableRef, scrollToTop: () => tableRef.value?.setScrollTop(0) })
</script>

<template>
  <div class="art-table" :class="{ 'is-empty': tableData.length === 0 }">
    <ElTable
      ref="tableRef"
      v-loading="loading"
      :data="tableData"
      :row-key="rowKey"
      :default-expand-all="defaultExpandAll"
      :tree-props="treeProps"
      :stripe="options?.stripe"
      :border="options?.border"
      :size="options?.size"
      :header-cell-style="headerStyle"
      :max-height="maxHeight"
      style="width: 100%"
      @selection-change="emit('selection-change', $event)"
      @sort-change="emit('sort-change', { prop: $event.prop, order: $event.order })"
    >
      <template v-for="column in visibleColumns" :key="column.prop || column.type">
        <ElTableColumn
          v-if="column.type === 'selection'"
          type="selection"
          :width="column.width || 48"
          :fixed="column.fixed"
        />
        <ElTableColumn
          v-else-if="column.type === 'globalIndex'"
          :label="column.label || '#'"
          :width="column.width || 70"
        >
          <template #default="{ $index }">
            {{ pagination ? (pagination.current - 1) * pagination.size + $index + 1 : $index + 1 }}
          </template>
        </ElTableColumn>
        <ElTableColumn
          v-else
          :prop="column.prop"
          :label="column.label"
          :width="column.width"
          :min-width="column.minWidth"
          :fixed="column.fixed"
          :sortable="column.sortable"
          :show-overflow-tooltip="column.showOverflowTooltip"
          :align="column.align"
        >
          <template
            v-if="column.prop && ($slots[column.prop] || column.formatter)"
            #default="scope"
          >
            <slot
              :name="column.prop"
              :row="scope.row"
              :value="scope.row[column.prop]"
              :index="scope.$index"
            >
              {{ column.formatter ? column.formatter(scope.row) : scope.row[column.prop] }}
            </slot>
          </template>
        </ElTableColumn>
      </template>
      <template #empty>
        <ElEmpty v-if="!loading" :description="emptyText" :image-size="104" />
      </template>
    </ElTable>
    <div v-if="pagination" class="art-table__pagination" :class="paginationAlign">
      <ElPagination
        :current-page="pagination.current"
        :page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="pageSizes"
        :layout="pageLayout"
        :pager-count="width < 1024 ? 5 : 7"
        background
        :disabled="loading"
        @current-change="handlePage"
        @size-change="emit('pagination:size-change', $event)"
      />
    </div>
  </div>
</template>
