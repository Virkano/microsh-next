import { dictField, field, type Module } from '@/composables/crud/schema'

export const configModule: Module = {
  title: '参数设置',
  description: '系统运行参数',
  api: '/system/config',
  id: 'configId',
  permission: 'system:config',
  table: { sort: ['configKey'] },
  columns: ['configName', 'configKey', 'configValue', 'configType', 'createTime'],
  search: ['configName', 'configKey'],
  defaults: { configType: 'N' },
  fields: [
    field('configName', '参数名称', true),
    field('configKey', '参数键名', true),
    field('configValue', '参数键值', true, 'textarea'),
    dictField('configType', '系统内置', 'sys_yes_no'),
    field('remark', '备注', false, 'textarea')
  ]
}
