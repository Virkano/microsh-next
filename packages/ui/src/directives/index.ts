import type { App } from 'vue'
import { accessGetterKey, createAccessDirectives, type AccessGetter } from './access'
import { vHighlight } from './highlight'
import { vRipple } from './ripple'

export { createAccessDirectives, createPermissionChecker, usePermission } from './access'
export { vHighlight, vRipple }
export type { AccessRule, DirectiveAccess } from './access'

/** 主、子应用分别安装，权限数据始终从各自当前会话读取。 */
export function installUiDirectives(app: App, getAccess: AccessGetter): void {
  const access = createAccessDirectives(getAccess)
  app.provide(accessGetterKey, getAccess)
  app.directive('hasPermi', access.hasPermi)
  app.directive('hasRole', access.hasRole)
  app.directive('ripple', vRipple)
  app.directive('highlight', vHighlight)
}
