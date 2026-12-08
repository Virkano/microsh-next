import { api } from '../client'
import type { AdminRow } from '@/composables/crud/tree'

export const listDepartments = () => api<AdminRow[]>('/system/dept/list')
export const listMenus = () => api<AdminRow[]>('/system/menu/list')
export const menuTreeOptions = () => api<AdminRow[]>('/system/menu/treeselect')
export const roleMenuTree = (roleId: unknown) => api(`/system/menu/roleMenuTreeselect/${roleId}`)
export const userFormOptions = () => api('/system/user/')
