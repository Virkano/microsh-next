import type { App } from 'vue'
import { createAccessDirectives, type DirectiveAccess } from './access'
import { vHighlight } from './highlight'
import { vRipple } from './ripple'

export { createAccessDirectives, vHighlight, vRipple }
export type { DirectiveAccess } from './access'

/** 主、子应用分别安装，权限数据始终从各自当前会话读取。 */
export function installUiDirectives(app: App, getAccess: () => DirectiveAccess): void {
  const access = createAccessDirectives(getAccess)
  app.directive('permission', access.permission)
  app.directive('role', access.role)
  app.directive('ripple', vRipple)
  app.directive('highlight', vHighlight)
}
