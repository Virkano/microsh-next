import { api, query } from './client'

/** 表格与编辑器共用的若依 CRUD 端点。具体接口地址由页面模块配置决定。 */
export const listRecords = <T>(base: string, params: Record<string, unknown>) =>
  api<T>(`${base}/list${query(params)}`)

export const getRecord = <T>(base: string, id: unknown) => api<T>(`${base}/${id}`)

export const saveRecord = (base: string, body: unknown, editing: boolean) =>
  api(base, editing ? 'PUT' : 'POST', body)

export const deleteRecords = (base: string, ids: unknown) => api(`${base}/${ids}`, 'DELETE')

export const changeRecordStatus = (base: string, idKey: string, id: unknown, status: string) =>
  api(`${base}/changeStatus`, 'PUT', { [idKey]: id, status })

export const refreshRecordCache = (base: string) => api(`${base}/refreshCache`, 'DELETE')
