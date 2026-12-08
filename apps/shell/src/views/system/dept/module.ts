import { dictField, field, type Module } from '@/composables/crud/schema'

export const deptModule: Module = {
  title: '部门管理',
  description: '部门层级、负责人和联系方式',
  api: '/system/dept',
  id: 'deptId',
  permission: 'system:dept',
  table: { treeLabel: 'deptName', initialExpandAll: true, operationWidth: 132 },
  columns: ['deptName', 'parentName', 'orderNum', 'leader', 'phone', 'status', 'createTime'],
  search: ['deptName', 'status'],
  tree: true,
  defaults: { parentId: 0, orderNum: 1, status: '0' },
  fields: [
    field('parentId', '上级部门', false, 'parentDept'),
    field('deptName', '部门名称', true),
    field('orderNum', '显示顺序', true, 'number'),
    field('leader', '负责人'),
    field('phone', '联系电话'),
    field('email', '邮箱'),
    dictField('status', '状态', 'sys_normal_disable')
  ]
}
