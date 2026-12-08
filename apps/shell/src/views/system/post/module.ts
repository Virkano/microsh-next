import { dictField, field, type Module } from '@/composables/crud/schema'

export const postModule: Module = {
  title: '岗位管理',
  description: '岗位编码、名称和状态',
  api: '/system/post',
  id: 'postId',
  permission: 'system:post',
  table: { sort: ['postSort'] },
  columns: ['postCode', 'postName', 'postSort', 'status', 'createTime'],
  search: ['postCode', 'postName', 'status'],
  defaults: { postSort: 1, status: '0' },
  fields: [
    field('postCode', '岗位编码', true),
    field('postName', '岗位名称', true),
    field('postSort', '显示顺序', true, 'number'),
    dictField('status', '状态', 'sys_normal_disable'),
    field('remark', '备注', false, 'textarea')
  ]
}
