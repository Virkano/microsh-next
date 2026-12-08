import { dictField, type Module } from '@/composables/crud/schema'

export const logininforModule: Module = {
  title: '登录日志',
  description: '查看用户登录记录',
  api: '/system/logininfor',
  id: 'infoId',
  permission: 'system:logininfor',
  table: { sort: ['accessTime'] },
  columns: ['userName', 'ipaddr', 'msg', 'status', 'accessTime'],
  search: ['userName', 'ipaddr', 'status'],
  readonly: true,
  fields: [dictField('status', '状态', 'sys_common_status')]
}
