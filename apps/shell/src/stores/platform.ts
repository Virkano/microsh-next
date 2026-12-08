import { createPinia, defineStore } from 'pinia'
import { reactive, shallowRef, watch } from 'vue'
import type { AccessSnapshot, Session } from '@microsh/core'
import { readSystemSettings, writeSystemSettings } from '@microsh/core'

/** 为组件 setup 外部的会话服务和路由守卫提供明确的 Pinia 实例。 */
export const platformPinia = createPinia()

export const useSessionStore = defineStore('shell-session', () => {
  const currentSession = shallowRef<Session | null>(null)
  const currentAccess = shallowRef<AccessSnapshot>({
    menus: [],
    routes: [],
    roles: [],
    permissions: []
  })
  return { currentSession, currentAccess }
})

export const useSettingsStore = defineStore('shell-settings', () => {
  const settings = reactive(readSystemSettings(localStorage))
  watch(
    settings,
    () => {
      try {
        writeSystemSettings(localStorage, settings)
      } catch {
        /* 浏览器存储不可用时保留内存设置 */
      }
    },
    { deep: true }
  )
  return { settings }
})
