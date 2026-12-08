import { type Module } from '@/composables/crud/schema'

export const onlineModule: Module = {
  title: '在线用户',
  description: '当前在线会话',
  api: '/system/online',
  id: 'tokenId',
  permission: 'monitor:online',
  table: { clientPagination: true, forceActions: true, disableBulkRemove: true },
  columns: ['userName', 'ipaddr', 'loginLocation', 'browser', 'loginTime'],
  search: ['userName', 'ipaddr'],
  readonly: true,
  fields: []
}
