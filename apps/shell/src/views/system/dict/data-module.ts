import { dictField, field, type Module } from '@/composables/crud/schema'

export const dictDataModule: Module = {
  title: '字典数据',
  description: '维护所选字典类型的选项',
  api: '/system/dict/data',
  id: 'dictCode',
  permission: 'system:dict',
  table: { sort: ['dictSort'] },
  columns: ['dictLabel', 'dictValue', 'dictSort', 'isDefault', 'status', 'createTime'],
  search: ['dictLabel', 'status'],
  defaults: { dictSort: 1, isDefault: 'N', status: '0' },
  fields: [
    field('dictType', '字典类型', true),
    field('dictLabel', '字典标签', true),
    field('dictValue', '字典键值', true),
    field('dictSort', '显示顺序', false, 'number'),
    dictField('isDefault', '默认选项', 'sys_yes_no'),
    dictField('status', '状态', 'sys_normal_disable'),
    field('cssClass', '样式类'),
    field('listClass', '回显样式', false, 'select', [
      { label: '默认', value: 'default' },
      { label: '主要', value: 'primary' },
      { label: '成功', value: 'success' },
      { label: '提示', value: 'info' },
      { label: '警告', value: 'warning' },
      { label: '危险', value: 'danger' }
    ]),
    field('remark', '备注', false, 'textarea')
  ]
}
