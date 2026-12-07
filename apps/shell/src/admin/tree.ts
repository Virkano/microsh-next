export type AdminRow = Record<string, unknown>
// 兼容现有若依管理模块的导入路径，实际实现集中在可发布工具包。
export { makeTree, filterTree } from '@microsh/core'
