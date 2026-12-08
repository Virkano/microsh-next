import {
  inject,
  watchEffect,
  type Directive,
  type DirectiveBinding,
  type InjectionKey,
  type WatchStopHandle
} from 'vue'
import { hasAnyPermission, hasAnyRole } from '@microsh/core'

/** 主、子应用各自提供当前权限，不让组件包依赖某个应用的 Store。 */
export interface DirectiveAccess {
  permissions: readonly string[]
  roles: readonly string[]
}

export type AccessRule = string | readonly string[]
export type AccessGetter = () => DirectiveAccess

export const accessGetterKey: InjectionKey<AccessGetter> = Symbol('microsh-access-getter')

/** 与若依 checkPermi / checkRole 一致：数组内任意一项命中即通过。 */
export function createPermissionChecker(getAccess: AccessGetter) {
  return {
    checkPermi(rule: AccessRule): boolean {
      return Boolean(rule?.length) && hasAnyPermission(getAccess().permissions, rule)
    },
    checkRole(rule: AccessRule): boolean {
      return Boolean(rule?.length) && hasAnyRole(getAccess().roles, rule)
    }
  }
}

/** 在 setup 内使用，自动读取当前应用注入的权限快照。 */
export function usePermission() {
  const getAccess = inject(accessGetterKey)
  if (!getAccess) throw new Error('请先调用 installUiDirectives 安装权限能力')
  return createPermissionChecker(getAccess)
}

interface VisibilityState {
  rule: AccessRule
  hidden: boolean
  display: string
  priority: string
  stop: WatchStopHandle
}

/** 同步权限时保留元素，账号切换后可恢复；important 保证组件库样式不会覆盖隐藏。 */
function createAccessDirective(getAccess: AccessGetter, kind: 'permission' | 'role') {
  const states = new WeakMap<HTMLElement, VisibilityState>()
  const allowed = (rule: AccessRule) => {
    if (!rule || !rule.length) return false
    const access = getAccess()
    return kind === 'permission'
      ? hasAnyPermission(access.permissions, rule)
      : hasAnyRole(access.roles, rule)
  }
  function apply(el: HTMLElement, state: VisibilityState) {
    if (allowed(state.rule)) {
      if (state.hidden) {
        if (state.display) el.style.setProperty('display', state.display, state.priority)
        else el.style.removeProperty('display')
        state.hidden = false
      }
      el.hidden = false
      return
    }
    if (!state.hidden) {
      state.display = el.style.getPropertyValue('display')
      state.priority = el.style.getPropertyPriority('display')
      state.hidden = true
    }
    el.hidden = true
    el.style.setProperty('display', 'none', 'important')
  }
  const directive: Directive<HTMLElement, AccessRule> = {
    mounted(el: HTMLElement, binding: DirectiveBinding<AccessRule>) {
      const state: VisibilityState = {
        rule: binding.value,
        hidden: false,
        display: '',
        priority: '',
        stop: () => {}
      }
      states.set(el, state)
      state.stop = watchEffect(() => apply(el, state))
    },
    updated(el: HTMLElement, binding: DirectiveBinding<AccessRule>) {
      const state = states.get(el)
      if (!state) return
      state.rule = binding.value
      apply(el, state)
    },
    beforeUnmount(el: HTMLElement) {
      states.get(el)?.stop()
      states.delete(el)
    }
  }
  return directive
}

export function createAccessDirectives(getAccess: AccessGetter) {
  return {
    hasPermi: createAccessDirective(getAccess, 'permission'),
    hasRole: createAccessDirective(getAccess, 'role')
  }
}
