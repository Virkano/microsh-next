import { computed, ref, watch, type ComputedRef } from 'vue'
import { defaultSystemSettings } from '@microsh/core'
import {
  ElMessage,
  ElMessageBox,
  useArtTable,
  type ArtSearchItem,
  type ArtTableColumn,
  type ArtTableOptions
} from '@microsh/ui'
import { listRecords, deleteRecords } from '@/api/crud'
import { errorMessage, isCancelled } from './errors'
import { labels, type Module } from './schema'
import { filterTree, makeTree, type AdminRow } from './tree'
import { isDemoMode } from '@/session'
import { loadDictOptions, optionsForField } from '@/composables/useDictOptions'

interface TableContext {
  module: ComputedRef<Module>
  can: (action: string) => boolean
  requestParams?: (params: Record<string, unknown>) => void
}
const columnWidths: Record<string, Partial<ArtTableColumn>> = {
  menuName: { minWidth: 210 },
  deptName: { minWidth: 200 },
  dictName: { minWidth: 150 },
  dictType: { minWidth: 190 },
  icon: { width: 95 },
  menuType: { width: 75, align: 'center' },
  orderNum: { width: 65, align: 'center' },
  parentName: { minWidth: 130 },
  path: { minWidth: 125 },
  component: { minWidth: 180 },
  perms: { minWidth: 140 },
  status: { width: 80, align: 'center' },
  isDefault: { width: 85, align: 'center' },
  createTime: { width: 178 },
  updateTime: { width: 178 },
  accessTime: { width: 178 },
  operTime: { width: 178 },
  dictSort: { width: 80, align: 'center' },
  roleSort: { width: 80, align: 'center' },
  postSort: { width: 80, align: 'center' },
  dictLabel: { minWidth: 150 },
  dictValue: { minWidth: 140 },
  configValue: { minWidth: 190 }
}
const columnLabel = (key: string) => labels[key] || key

export function useCrudTable(ctx: TableContext) {
  const searchForm = ref<Record<string, unknown>>({})
  const showSearchBar = ref(defaultSystemSettings.display.showListSearch)
  const tableOptions = ref<ArtTableOptions>({
    size: defaultSystemSettings.table.size,
    stripe: defaultSystemSettings.table.stripe,
    border: defaultSystemSettings.table.border,
    headerBackground: defaultSystemSettings.table.headerBackground
  })
  const columnChecks = ref<ArtTableColumn[]>([])
  const selectedRows = ref<AdminRow[]>([])
  const expandAll = ref(Boolean(ctx.module.value.table?.initialExpandAll))
  const activeModuleKey = computed(() => ctx.module.value.id)
  const hasActions = computed(
    () =>
      !ctx.module.value.readonly ||
      ctx.can('remove') ||
      Boolean(ctx.module.value.table?.forceActions)
  )
  const canBulkRemove = computed(
    () => !ctx.module.value.tree && !ctx.module.value.table?.disableBulkRemove && ctx.can('remove')
  )
  const searchItems = computed<ArtSearchItem[]>(() => {
    const items: ArtSearchItem[] = ctx.module.value.search.map((key) => {
      const field = ctx.module.value.fields.find((item) => item.key === key)
      return {
        key,
        label: columnLabel(key),
        type: field?.kind === 'select' ? 'select' : 'input',
        options: optionsForField(field),
        props: {
          placeholder: `${field?.kind === 'select' ? '请选择' : '请输入'}${columnLabel(key)}`,
          clearable: true
        }
      }
    })
    if (!ctx.module.value.tree && ctx.module.value.columns.includes('createTime'))
      items.push({
        key: 'createdRange',
        label: '创建时间',
        type: 'daterange',
        props: {
          startPlaceholder: '开始日期',
          endPlaceholder: '结束日期',
          rangeSeparator: '至'
        }
      })
    return items
  })
  const table = useArtTable<AdminRow>({
    immediate: false,
    pageSize: defaultSystemSettings.table.pageSize,
    fetch: async (params) => {
      if (isDemoMode)
        throw new Error('管理页面需要连接 RuoYi-Cloud。请使用 VITE_AUTH_MODE=ruoyi 启动主应用。')
      const request: Record<string, unknown> = { ...params }
      if (ctx.module.value.tree) {
        delete request.pageNum
        delete request.pageSize
        delete request.menuName
        delete request.deptName
        delete request.status
      }
      ctx.requestParams?.(request)
      const result = await listRecords<AdminRow>(ctx.module.value.api, request)
      const raw = Array.isArray(result.rows)
        ? result.rows
        : Array.isArray(result.data)
          ? result.data
          : []
      const lookup = new Map(raw.map((item) => [String(item[ctx.module.value.id]), item]))
      const mapped = raw.map((item) => ({
        ...item,
        parentName:
          item.parentName ||
          lookup.get(String(item.parentId))?.[ctx.module.value.table?.treeLabel || 'deptName'] ||
          '—'
      }))
      const data = ctx.module.value.table?.clientPagination
        ? mapped.slice((params.pageNum - 1) * params.pageSize, params.pageNum * params.pageSize)
        : mapped
      return {
        rows: data,
        total: ctx.module.value.table?.clientPagination
          ? mapped.length
          : typeof result.total === 'number'
            ? result.total
            : data.length
      }
    }
  })
  const { data: rows, loading, error, pagination } = table
  const treeFilterActive = computed(
    () =>
      ctx.module.value.tree &&
      Boolean(
        String(table.filters.value[ctx.module.value.table?.treeLabel || 'deptName'] || '').trim() ||
          (table.filters.value.status !== undefined && table.filters.value.status !== '')
      )
  )
  const tableRows = computed(() => {
    if (!ctx.module.value.tree) return rows.value
    const nameKey = ctx.module.value.table?.treeLabel || 'deptName'
    const nodes = makeTree(rows.value, ctx.module.value.id, nameKey)
    if (!treeFilterActive.value) return nodes
    const term = String(table.filters.value[nameKey] || '')
      .trim()
      .toLowerCase()
    const status = table.filters.value.status
    return filterTree(
      nodes,
      (item) =>
        (!term ||
          String(item[nameKey] || '')
            .toLowerCase()
            .includes(term)) &&
        (status === undefined || status === '' || item.status === status)
    )
  })
  watch(rows, () => {
    selectedRows.value = []
  })
  watch(
    ctx.module,
    () => {
      const treeName = ctx.module.value.table?.treeLabel || 'deptName'
      columnChecks.value = [
        ...(canBulkRemove.value
          ? [
              {
                type: 'selection' as const,
                label: '多选',
                width: 48,
                fixed: 'left' as const,
                disabled: true
              }
            ]
          : []),
        ...(!ctx.module.value.tree
          ? [{ type: 'globalIndex' as const, label: '#', width: 54 }]
          : []),
        ...ctx.module.value.columns.map((key) => ({
          prop: key,
          label: columnLabel(key),
          minWidth: 120,
          ...columnWidths[key],
          ...(ctx.module.value.tree && key === treeName
            ? { fixed: 'left' as const, disabled: true }
            : {}),
          visible: ctx.module.value.tree
            ? key !== 'parentName' && key !== 'component'
            : !ctx.module.value.table?.hiddenColumns?.includes(key),
          sortable: ctx.module.value.table?.sort?.includes(key) ? ('custom' as const) : false,
          showOverflowTooltip: true
        })),
        ...(hasActions.value
          ? [
              {
                prop: 'operation',
                label: '操作',
                width: ctx.module.value.table?.operationWidth || 112,
                fixed: 'right' as const,
                disabled: true
              }
            ]
          : [])
      ]
    },
    { immediate: true }
  )

  function textValue(row: AdminRow, key: string): string {
    if (key === 'deptName')
      return String((row.dept as AdminRow | undefined)?.deptName || row.deptName || '—')
    const value = row[key]
    if (value === undefined || value === null || value === '') return '—'
    const label = optionsForField(ctx.module.value.fields.find((field) => field.key === key)).find(
      (item) => String(item.value) === String(value)
    )?.label
    if (label) return label
    return String(value)
  }
  async function load() {
    const types = ctx.module.value.fields.flatMap((field) =>
      field.dictType ? [field.dictType] : []
    )
    // 字典加载失败时列表仍可使用；错误明确提示，避免拿写死选项掩盖接口问题。
    const dictionary = isDemoMode
      ? Promise.resolve()
      : loadDictOptions(types).catch((cause) => {
          ElMessage.error(`字典数据加载失败：${errorMessage(cause)}`)
        })
    await Promise.all([table.load(), dictionary])
  }
  function paramsForSearch(values: Record<string, unknown>): Record<string, unknown> {
    const params = { ...values }
    const range = params.createdRange
    delete params.createdRange
    if (Array.isArray(range) && range.length === 2) {
      params['params[beginTime]'] = range[0]
      params['params[endTime]'] = `${range[1]} 23:59:59`
    }
    return params
  }
  function handleSearch(values: Record<string, unknown>) {
    void table.search(paramsForSearch(values))
  }
  function handleSort(value: { prop: string; order: 'ascending' | 'descending' | null }) {
    if (ctx.module.value.table?.sort?.includes(value.prop))
      void table.setSort({ prop: value.prop, order: value.order })
  }
  function resetSearch() {
    searchForm.value = {}
    void table.reset()
  }
  async function bulkRemove() {
    const ids = selectedRows.value
      .map((row) => row[ctx.module.value.id])
      .filter((value) => value !== undefined)
    if (!ids.length) return false
    try {
      await ElMessageBox.confirm(`确定删除选中的 ${ids.length} 条记录吗？`, '批量删除', {
        type: 'warning'
      })
      await deleteRecords(ctx.module.value.api, ids.join(','))
      selectedRows.value = []
      ElMessage.success('批量删除成功')
      await table.load()
      return true
    } catch (cause) {
      if (!isCancelled(cause)) ElMessage.error(errorMessage(cause))
      return false
    }
  }
  return {
    searchForm,
    showSearchBar,
    tableOptions,
    columnChecks,
    selectedRows,
    expandAll,
    activeModuleKey,
    hasActions,
    searchItems,
    tableRows,
    treeFilterActive,
    table,
    rows,
    loading,
    error,
    pagination,
    textValue,
    paramsForSearch,
    handleSearch,
    handleSort,
    resetSearch,
    bulkRemove,
    load,
    toggleTree: () => {
      expandAll.value = !expandAll.value
    }
  }
}
