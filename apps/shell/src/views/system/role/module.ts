import { dictField, field, type Module } from '@/composables/crud/schema'

export const roleModule: Module = {
  title: '角色管理',
  description: '配置角色与菜单、操作权限',
  api: '/system/role',
  id: 'roleId',
  permission: 'system:role',
  table: { sort: ['roleSort'] },
  columns: ['roleName', 'roleKey', 'roleSort', 'status', 'createTime'],
  search: ['roleName', 'roleKey', 'status'],
  defaults: {
    roleSort: 1,
    status: '0',
    menuCheckStrictly: false
  },
  fields: [
    field('roleName', '角色名称', true),
    field('roleKey', '权限字符', true),
    field('roleSort', '显示顺序', true, 'number'),
    dictField('status', '状态', 'sys_normal_disable'),
    field('remark', '备注', false, 'textarea')
  ]
}
