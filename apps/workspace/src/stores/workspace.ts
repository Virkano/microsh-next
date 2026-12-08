import { defineStore } from 'pinia'
import { shallowRef } from 'vue'
import type { AccessSnapshot } from '@microsh/core'

export const useWorkspaceStore = defineStore('workspace-access', () => {
  const access = shallowRef<AccessSnapshot>({ menus: [], routes: [], roles: [], permissions: [] })
  function setAccess(value: AccessSnapshot) {
    access.value = value
  }
  return { access, setAccess }
})
