import { dictField, field, type Module } from '@/composables/crud/schema'

export const menuModule: Module = {
  title: '菜单管理',
  description: '配置主应用和子应用的路由、权限与显示顺序',
  api: '/system/menu',
  id: 'menuId',
  permission: 'system:menu',
  table: { treeLabel: 'menuName', operationWidth: 132 },
  columns: [
    'menuName',
    'icon',
    'menuType',
    'parentName',
    'orderNum',
    'path',
    'component',
    'perms',
    'status'
  ],
  search: ['menuName', 'status'],
  tree: true,
  defaults: {
    parentId: 0,
    orderNum: 1,
    menuType: 'C',
    isFrame: '1',
    isCache: '0',
    visible: '0',
    status: '0'
  },
  fields: [
    field('parentId', '上级菜单', false, 'parentMenu'),
    field('menuType', '菜单类型', true, 'select', [
      { label: '目录', value: 'M' },
      { label: '菜单', value: 'C' },
      { label: '按钮', value: 'F' }
    ]),
    field('menuName', '菜单名称', true),
    field('orderNum', '显示顺序', true, 'number'),
    field('path', '路由地址'),
    field('component', '组件标识'),
    field('routeName', '路由名称'),
    field('perms', '权限字符'),
    field('icon', '图标'),
    field('query', '路由参数'),
    field('isFrame', '外链', false, 'select', [
      { label: '否', value: '1' },
      { label: '是', value: '0' }
    ]),
    field('isCache', '缓存', false, 'select', [
      { label: '缓存', value: '0' },
      { label: '不缓存', value: '1' }
    ]),
    dictField('visible', '显示', 'sys_show_hide'),
    dictField('status', '状态', 'sys_normal_disable')
  ]
}
