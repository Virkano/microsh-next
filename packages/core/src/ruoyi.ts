/** 若依 Cloud 的菜单结构映射入口；其他后端可以只使用 core 的通用授权规则。 */
export { buildAccess, normalizeMenuIcon, ruoyiMenuIconMap } from './access/index.js'
export type { RuoYiRoute, ShellPage } from './access/index.js'
