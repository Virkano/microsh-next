import assert from 'node:assert/strict'
import test from 'node:test'
import { canVisit, hasAnyPermission, hasAnyRole } from '../dist/index.js'
import { buildAccess } from '../dist/ruoyi.js'

test('共享权限判断支持若依通配权限与管理员角色', () => {
  assert.equal(hasAnyPermission(['system:user:list'], ['system:user:add', 'system:user:list']), true)
  assert.equal(hasAnyPermission(['system:user:list'], 'system:user:remove'), false)
  assert.equal(hasAnyPermission(['*:*:*'], 'system:user:remove'), true)
  assert.equal(hasAnyRole(['viewer'], ['editor', 'viewer']), true)
  assert.equal(hasAnyRole(['viewer'], 'admin'), false)
  assert.equal(hasAnyRole(['admin'], 'viewer'), true)
})

test('role menus keep RuoYi sibling order across shell, child app and external links', () => {
  const access = buildAccess([
    { path: 'workspace', meta: { title: '工作台' }, children: [
      { path: 'overview', meta: { title: '概览' } },
      { path: 'detail/:id', hidden: true, meta: { title: '详情' } }
    ] },
    { path: 'system', meta: { title: '系统管理' }, children: [
      { path: 'role', meta: { title: '角色管理' } },
      { path: 'log', meta: { title: '日志管理' }, children: [
        { path: 'logininfor', meta: { title: '登录日志' } },
        { path: 'operlog', meta: { title: '操作日志' } }
      ] },
      { path: 'https://docs.example.com', meta: { title: '文档' } },
      { path: 'user', meta: { title: '用户管理' } }
    ] },
    { path: 'https://example.com', meta: { title: '官网' } }
  ], [
    { path: '/system/user' },
    { path: '/system/log/operlog' },
    { path: '/system/log/logininfor' },
    { path: '/system/role' }
  ], { apps: [{ name: 'workspace', title: '工作台', routeBase: '/workspace', entry: '/' }] },
  { userId: '1', displayName: 'Test', roles: ['user'], permissions: [] })

  assert.deepEqual(access.menus.map(item => item.path), ['/workspace', '/system', 'https://example.com'])
  assert.deepEqual(access.menus[0].children.map(item => item.path), ['/workspace/overview'])
  assert.deepEqual(access.menus[1].children.map(item => item.path), ['/system/role', '/system/log', 'https://docs.example.com', '/system/user'])
  assert.deepEqual(access.menus[1].children[1].children.map(item => item.path), ['/system/log/logininfor', '/system/log/operlog'])
  assert.deepEqual(access.routes.map(item => item.path), [
    '/workspace/overview', '/workspace/detail/:id', '/system/role',
    '/system/log/logininfor', '/system/log/operlog', '/system/user'
  ])
  assert.equal(canVisit(access, '/workspace/detail/42'), true)
  assert.equal(access.menus[0].children.some(item => item.path.includes('detail')), false)
})

test('hidden parents hide descendants from menus while keeping their grants', () => {
  const access = buildAccess([
    { path: 'system', hidden: true, meta: { title: '系统管理' }, children: [
      { path: 'user', meta: { title: '用户管理' } }
    ] }
  ], [{ path: '/system/user' }], { apps: [] },
  { userId: '1', displayName: 'Test', roles: [], permissions: [] })

  assert.deepEqual(access.menus, [])
  assert.equal(canVisit(access, '/system/user'), true)
})

test('child widget pages follow menu hierarchy and role grants', () => {
  const manifest = { apps: [{ name: 'workspace', title: '工作台', routeBase: '/workspace', entry: '/' }] }
  const session = { userId: '2', displayName: 'User', roles: ['user'], permissions: [] }
  const access = buildAccess([{ path: 'workspace', meta: { title: '工作台' }, children: [
    { path: 'overview', meta: { title: '概览' } },
    { path: 'widgets', meta: { title: '组件示例' }, children: [
      { path: 'visual', meta: { title: '视觉组件' } },
      { path: 'interaction', meta: { title: '交互组件' } }
    ] }
  ] }], [], manifest, session)

  assert.deepEqual(access.menus[0].children[1].children.map(item => item.path), [
    '/workspace/widgets/visual', '/workspace/widgets/interaction'
  ])
  assert.equal(canVisit(access, '/workspace/widgets/visual'), true)
  assert.equal(canVisit(access, '/workspace/widgets/media'), false)
})
