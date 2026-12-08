import type { DefineComponent } from 'vue'
import type { ArtTableProps } from './ArtTable.types'

// Vue 类型工具未对 ArtTable 的动态列模板发出声明；发布包从这里补齐组件入口。
export type { ArtTableColumn, ArtPagination, ArtTableOptions } from './ArtTable.types'
declare const ArtTable: DefineComponent<ArtTableProps>
export default ArtTable
