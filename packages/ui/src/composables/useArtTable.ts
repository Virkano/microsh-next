import { onMounted, reactive, ref, type Ref } from 'vue'
import type { ArtPagination } from '../components/ArtTable.types'
import { defaultSystemSettings } from '@microsh/core'

export interface ArtTableResult<T> {
  rows: T[]
  total: number
}
export interface ArtTableRequest {
  pageNum: number
  pageSize: number
  orderByColumn?: string
  isAsc?: 'asc' | 'desc'
  [key: string]: unknown
}
export interface UseArtTableOptions<T> {
  fetch: (params: ArtTableRequest) => Promise<ArtTableResult<T>>
  pageSize?: number
  immediate?: boolean
  paginated?: boolean
  initialSearch?: Record<string, unknown>
}
/** 统一管理请求状态、服务端分页、已提交筛选条件、远程排序和过期响应保护。 */
export function useArtTable<T>(options: UseArtTableOptions<T>) {
  const data = ref<T[]>([]) as Ref<T[]>
  const loading = ref(false)
  const error = ref('')
  const pagination = reactive<ArtPagination>({
    current: 1,
    size: options.pageSize || defaultSystemSettings.table.pageSize,
    total: 0
  })
  const filters = ref<Record<string, unknown>>({ ...(options.initialSearch || {}) })
  const sort = ref<{ prop: string; order: 'asc' | 'desc' } | null>(null)
  let sequence = 0
  async function load(): Promise<void> {
    const current = ++sequence
    loading.value = true
    error.value = ''
    const params: ArtTableRequest = {
      ...filters.value,
      pageNum: pagination.current,
      pageSize: pagination.size
    }
    if (sort.value) {
      params.orderByColumn = sort.value.prop
      params.isAsc = sort.value.order
    }
    try {
      const result = await options.fetch(params)
      if (current !== sequence) return
      data.value = result.rows
      pagination.total = result.total
      if (
        options.paginated !== false &&
        pagination.current > 1 &&
        !result.rows.length &&
        result.total > 0
      ) {
        pagination.current = Math.max(1, Math.ceil(result.total / pagination.size))
        await load()
      }
    } catch (cause) {
      if (current !== sequence) return
      data.value = []
      pagination.total = 0
      error.value = cause instanceof Error ? cause.message : '列表加载失败'
    } finally {
      if (current === sequence) loading.value = false
    }
  }
  function search(params: Record<string, unknown>): Promise<void> {
    filters.value = { ...params }
    pagination.current = 1
    return load()
  }
  function reset(): Promise<void> {
    return search(options.initialSearch || {})
  }
  function setPage(value: number): Promise<void> {
    pagination.current = value
    return load()
  }
  function setSize(value: number): Promise<void> {
    pagination.size = value
    pagination.current = 1
    return load()
  }
  function setSort(value: {
    prop?: string
    order?: 'ascending' | 'descending' | null
  }): Promise<void> {
    sort.value =
      value.prop && value.order
        ? { prop: value.prop, order: value.order === 'ascending' ? 'asc' : 'desc' }
        : null
    pagination.current = 1
    return load()
  }
  if (options.immediate !== false)
    onMounted(() => {
      void load()
    })
  return {
    data,
    loading,
    error,
    pagination,
    filters,
    sort,
    load,
    refresh: load,
    search,
    reset,
    setPage,
    setSize,
    setSort
  }
}
