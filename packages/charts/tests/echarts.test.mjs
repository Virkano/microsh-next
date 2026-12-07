import assert from 'node:assert/strict'
import test from 'node:test'
import { echarts, graphic } from '../dist/index.js'

test('ECharts 注册入口提供实例化与渐变工具', () => {
  assert.equal(typeof echarts.init, 'function')
  assert.equal(typeof graphic.LinearGradient, 'function')
})
