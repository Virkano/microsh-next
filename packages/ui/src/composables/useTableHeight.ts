import { computed, type Ref } from 'vue'

export interface TableHeightOptions {
  showTableHeader: Ref<boolean>
  paginationHeight: Ref<number>
  tableHeaderHeight: Ref<number>
  paginationSpacing: Ref<number>
}

/** 参考 art-pro 的表格高度计算；页面可按实际容器尺寸组合使用。 */
export function useTableHeight(options: TableHeightOptions) {
  const containerHeight = computed(() => {
    const header = options.showTableHeader.value ? (options.tableHeaderHeight.value || 44) + 12 : 0
    const pagination =
      options.paginationHeight.value > 0
        ? options.paginationHeight.value + options.paginationSpacing.value
        : 0
    const offset = Math.max(0, header + pagination)
    return { height: offset ? `calc(100% - ${offset}px)` : '100%' }
  })
  return { containerHeight }
}
