/** 表格组件的公开契约，组件、组合式函数和 npm 类型声明共用。 */
export interface ArtTableColumn {
  prop?: string
  label?: string
  type?: 'selection' | 'index' | 'globalIndex' | 'expand'
  width?: number | string
  minWidth?: number | string
  fixed?: boolean | 'left' | 'right'
  sortable?: boolean | 'custom'
  visible?: boolean
  disabled?: boolean
  showOverflowTooltip?: boolean
  align?: 'left' | 'center' | 'right'
  formatter?: (row: Record<string, unknown>) => unknown
}

export interface ArtPagination {
  current: number
  size: number
  total: number
}

export interface ArtTableOptions {
  size: 'small' | 'default' | 'large'
  stripe: boolean
  border: boolean
  headerBackground: boolean
}

export interface ArtTableProps {
  data?: Record<string, unknown>[]
  rows?: Record<string, unknown>[]
  columns: ArtTableColumn[]
  loading?: boolean
  pagination?: ArtPagination
  pageSizes?: number[]
  paginationAlign?: 'left' | 'center' | 'right'
  rowKey?: string
  defaultExpandAll?: boolean
  treeProps?: { children?: string; hasChildren?: string }
  options?: ArtTableOptions
  emptyText?: string
  maxHeight?: string | number
}
