import assert from 'node:assert/strict'
import test from 'node:test'
import {
  compareVersions, createNamespacedStorage, getLightColor,
  normalizePageResult, validateBankCard, validateChineseIDCard, validateEmail,
  validateIPv4Address, validatePhone
} from '../dist/index.js'
import { createSmartDebounce, createTableCache, normalizeHttpError, firstNavigablePath, makeTree, filterTree, createVersionedStorage, createThemePalette } from '../dist/index.js'

test('版本比较按数字段排序，并区分预发行版本', () => {
  assert.ok(compareVersions('2.10.0', '2.9.0') > 0)
  assert.ok(compareVersions('v1.2.0', '1.2.0-beta') > 0)
  assert.equal(compareVersions('1.0.0', '1.0'), 0)
})

test('分页结果兼容若依与嵌套响应', () => {
  assert.deepEqual(normalizePageResult({ rows: [{ id: 1 }], total: 20 }), { rows: [{ id: 1 }], total: 20 })
  assert.deepEqual(normalizePageResult({ data: { records: [{ id: 2 }], total: 4, current: 2 } }), { rows: [{ id: 2 }], total: 4, current: 2 })
})

test('通用校验覆盖合法与非法输入', () => {
  assert.equal(validatePhone('13800138000'), true)
  assert.equal(validatePhone('123'), false)
  assert.equal(validateEmail('hello@microsh.dev'), true)
  assert.equal(validateIPv4Address('256.1.1.1'), false)
  assert.equal(validateChineseIDCard('11010519491231002X'), true)
  assert.equal(validateBankCard('4111111111111111'), true)
})

test('存储命名空间避免不同应用的键冲突', () => {
  const map = new Map()
  const storage = { getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value), removeItem: key => map.delete(key) }
  createNamespacedStorage('shell', storage).set('theme', 'dark')
  assert.equal(createNamespacedStorage('shell', storage).get('theme', 'light'), 'dark')
  assert.equal(createNamespacedStorage('child', storage).get('theme', 'light'), 'light')
  assert.equal(getLightColor('#000000', 1), '#ffffff')
})

test('防抖共享最终结果，取消会拒绝等待者', async () => {
  const delayed = createSmartDebounce(async value => value * 2, 100)
  const first = delayed(2)
  const second = delayed(3)
  assert.equal(await delayed.flush(), 6)
  assert.deepEqual(await Promise.all([first, second]), [6, 6])
  const cancelled = delayed(4)
  delayed.cancel()
  await assert.rejects(cancelled, { name: 'DebounceCancelledError' })
})

test('表格缓存控制容量并归一化网络错误', () => {
  const cache = createTableCache({ maxSize: 2 })
  cache.set('a', 1)
  cache.set('b', 2)
  cache.get('a')
  cache.set('c', 3)
  assert.equal(cache.get('b'), undefined)
  assert.equal(cache.get('a'), 1)
  const error = normalizeHttpError({ response: { status: 403, data: { msg: '无权限', code: 403 } } })
  assert.equal(error.message, '无权限')
  assert.equal(error.status, 403)
  assert.equal(firstNavigablePath([{ path: '/group', children: [{ path: '/first' }] }]), '/first')
})

test('树构造与过滤保留祖先，版本存储迁移旧键', () => {
  const tree = makeTree([
    { menuId: 1, parentId: 0, menuName: '系统' },
    { menuId: 2, parentId: 1, menuName: '用户' }
  ], 'menuId', 'menuName')
  assert.equal(tree[0].children[0].label, '用户')
  assert.equal(filterTree(tree, node => node.label === '用户')[0].children.length, 1)
  const map = new Map([['settings@1:theme', '"dark"']])
  const storage = { getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value), removeItem: key => map.delete(key) }
  assert.equal(createVersionedStorage('settings', '2', ['1'], storage).get('theme', 'light'), 'dark')
  assert.equal(map.get('settings@2:theme'), '"dark"')
  assert.equal(createThemePalette('#5b7fff')['--el-color-primary'], '#5b7fff')
})
