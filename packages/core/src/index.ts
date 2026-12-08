/** 主子应用共用的协议、配置、权限和纯工具入口。 */
export * from './contracts/index.js'
export * from './config/index.js'
export * from './utils/index.js'
export { discoverPages } from './access/file-routes.js'
export {
  matchesRoute,
  canVisit,
  hasPermission,
  hasAnyPermission,
  hasAnyRole
} from './access/index.js'
