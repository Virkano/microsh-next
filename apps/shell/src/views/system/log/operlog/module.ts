import { dictField, type Module } from '@/composables/crud/schema'

export const operlogModule: Module = {
  title: '操作日志',
  description: '查看系统操作审计记录',
  api: '/system/operlog',
  id: 'operId',
  permission: 'system:operlog',
  table: { sort: ['operTime'] },
  columns: ['title', 'businessType', 'operName', 'operIp', 'status', 'operTime'],
  search: ['title', 'operName', 'status'],
  readonly: true,
  fields: [
    dictField('status', '状态', 'sys_common_status'),
    dictField('businessType', '操作类型', 'sys_oper_type')
  ]
}
