import type { Directive } from 'vue'
import { hasAnyPermission, hasAnyRole } from '@microsh/core'

/** 指令接收应用提供的当前权限快照，避免公共组件读取主应用 Store。 */
export interface DirectiveAccess {
  permissions: readonly string[]
  roles: readonly string[]
}

type Rule = string | readonly string[]

export function createAccessDirectives(getAccess: () => DirectiveAccess) {
  const permission: Directive<HTMLElement, Rule> = {
    mounted(el, binding) { applyPermission(el, binding.value) },
    updated(el, binding) { applyPermission(el, binding.value) }
  }
  const role: Directive<HTMLElement, Rule> = {
    mounted(el, binding) { applyRole(el, binding.value) },
    updated(el, binding) { applyRole(el, binding.value) }
  }
  function applyPermission(el: HTMLElement, rule: Rule) {
    el.hidden = !hasAnyPermission(getAccess().permissions, rule)
  }
  function applyRole(el: HTMLElement, rule: Rule) {
    el.hidden = !hasAnyRole(getAccess().roles, rule)
  }
  return { permission, role }
}
