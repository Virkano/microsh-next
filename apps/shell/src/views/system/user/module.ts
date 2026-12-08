import { dictField, field, type Module } from '@/composables/crud/schema'

export const userModule: Module = {
  title: '用户管理',
  description: '账号、部门、岗位和角色授权',
  api: '/system/user',
  id: 'userId',
  permission: 'system:user',
  table: { hiddenColumns: ['phonenumber', 'createTime'] },
  columns: ['userName', 'nickName', 'deptName', 'phonenumber', 'status', 'createTime'],
  search: ['userName', 'phonenumber', 'status'],
  defaults: { status: '0', sex: '0' },
  fields: [
    field('userName', '登录账号', true),
    field('nickName', '用户昵称', true),
    field('password', '登录密码', true, 'password'),
    field('deptId', '所属部门', false, 'dept'),
    field('phonenumber', '手机号码'),
    field('email', '邮箱'),
    dictField('sex', '性别', 'sys_user_sex'),
    dictField('status', '状态', 'sys_normal_disable'),
    field('postIds', '岗位', false, 'posts'),
    field('roleIds', '角色', false, 'roles'),
    field('remark', '备注', false, 'textarea')
  ]
}
