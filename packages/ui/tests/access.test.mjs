import assert from 'node:assert/strict'
import test from 'node:test'
import { nextTick, shallowRef } from 'vue'
import {
  createAccessDirectives,
  createPermissionChecker,
  installUiDirectives
} from '../dist/directives/index.js'

function fakeElement() {
  const values = new Map()
  return {
    hidden: false,
    style: {
      getPropertyValue: (key) => values.get(key)?.value || '',
      getPropertyPriority: (key) => values.get(key)?.priority || '',
      setProperty: (key, value, priority = '') => values.set(key, { value, priority }),
      removeProperty: (key) => values.delete(key)
    }
  }
}

test('若依式权限指令在授权变化时隐藏和恢复按钮', async () => {
  const access = shallowRef({ permissions: [], roles: [] })
  const directives = createAccessDirectives(() => access.value)
  const button = fakeElement()
  directives.hasPermi.mounted(button, { value: ['system:user:add'] })
  assert.equal(button.hidden, true)
  assert.equal(button.style.getPropertyValue('display'), 'none')

  access.value = { permissions: ['system:user:add'], roles: [] }
  await nextTick()
  assert.equal(button.hidden, false)
  assert.equal(button.style.getPropertyValue('display'), '')

  directives.hasPermi.updated(button, { value: ['system:user:remove'] })
  assert.equal(button.hidden, true)
  directives.hasPermi.beforeUnmount(button)
})

test('程序化权限与角色判断保持数组任意命中和超级权限语义', () => {
  const check = createPermissionChecker(() => ({
    permissions: ['system:user:list'],
    roles: ['viewer']
  }))
  assert.equal(check.checkPermi(['system:user:add', 'system:user:list']), true)
  assert.equal(check.checkPermi([]), false)
  assert.equal(check.checkRole(['editor', 'viewer']), true)
  assert.equal(check.checkRole(['admin']), false)
  const superCheck = createPermissionChecker(() => ({
    permissions: ['*:*:*'],
    roles: ['admin']
  }))
  assert.equal(superCheck.checkPermi(['system:role:remove']), true)
  assert.equal(superCheck.checkRole(['viewer']), true)
})

test('安装时只注册统一的权限指令名称', () => {
  const directives = new Map()
  const app = {
    provide() {},
    directive(name, implementation) {
      directives.set(name, implementation)
    }
  }
  installUiDirectives(app, () => ({ permissions: [], roles: [] }))
  assert.ok(directives.get('hasPermi'))
  assert.ok(directives.get('hasRole'))
  assert.equal(directives.has('permission'), false)
  assert.equal(directives.has('role'), false)
})
