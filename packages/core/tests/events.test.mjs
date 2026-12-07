import assert from 'node:assert/strict'
import test from 'node:test'
import { createEventBus } from '../dist/browser/index.js'

test('事件总线按实例隔离，支持一次性监听和清理', () => {
  const first = createEventBus()
  const second = createEventBus()
  const values = []
  const off = first.on('change', value => values.push(value))
  first.once('change', value => values.push(value * 10))
  first.emit('change', 2)
  first.emit('change', 3)
  second.emit('change', 4)
  off()
  first.emit('change', 5)
  assert.deepEqual(values, [2, 20, 3])
})

