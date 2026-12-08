import assert from 'node:assert/strict'
import test from 'node:test'
import { AxiosError } from 'axios'
import { HttpError } from '../dist/utils/http.js'
import { createHttpClient, httpStatusMessage, toHttpError } from '../dist/http/client.js'

function response(config, data = { code: 200, data: { id: 42 } }) {
  return { data, status: 200, statusText: 'OK', headers: {}, config }
}

test('请求和响应拦截器注入令牌，并由调用方校验业务响应', async () => {
  let received
  const http = createHttpClient({
    baseURL: '/api',
    getToken: () => 'test-token',
    validateResponse(data) {
      if (data.code !== 200) throw new HttpError(data.msg, { code: data.code })
    }
  })
  http.client.defaults.adapter = async (config) => {
    received = config
    return response(config)
  }
  assert.deepEqual((await http.request('/items/42')).data, { id: 42 })
  assert.equal(received.headers.Authorization, 'Bearer test-token')
  assert.equal(http.client.getUri({ url: '/items/42' }), '/api/items/42')

  await http.request('/items/42', 'GET', undefined, { headers: { Authorization: 'Bearer manual' } })
  assert.equal(received.headers.Authorization, 'Bearer manual')
  await http.request('/items/42', 'GET', undefined, { skipAuth: true })
  assert.equal(received.headers.Authorization, undefined)

  http.client.defaults.adapter = async (config) => response(config, { code: 500, msg: '业务失败' })
  await assert.rejects(
    http.request('/items/42'),
    (error) => error instanceof HttpError && error.message === '业务失败'
  )
})

test('并发 GET 复用同一请求；重复提交被拒绝，完成后可再次提交', async () => {
  let release
  let sends = 0
  const gate = new Promise((resolve) => {
    release = resolve
  })
  const http = createHttpClient({ baseURL: '/api' })
  http.client.defaults.adapter = async (config) => {
    sends += 1
    await gate
    return response(config)
  }
  const first = http.request('/items', 'GET', undefined, { params: { a: 1, b: 2 } })
  const same = http.request('/items', 'GET', undefined, { params: { b: 2, a: 1 } })
  assert.strictEqual(first, same)
  release()
  await Promise.all([first, same])
  assert.equal(sends, 1)

  let finishWrite
  const writeGate = new Promise((resolve) => {
    finishWrite = resolve
  })
  http.client.defaults.adapter = async (config) => {
    sends += 1
    await writeGate
    return response(config)
  }
  const write = http.request('/items', 'POST', { a: 1, b: 2 })
  await assert.rejects(
    http.request('/items', 'POST', { b: 2, a: 1 }),
    (error) => error.code === 'DUPLICATE_REQUEST'
  )
  finishWrite()
  await write
  await http.request('/items', 'POST', { a: 1, b: 2 })
  assert.equal(sends, 3)
})

test('单次请求可覆盖去重策略，失败后释放占用', async () => {
  let sends = 0
  let release
  const gate = new Promise((resolve) => {
    release = resolve
  })
  const http = createHttpClient({ baseURL: '/api' })
  http.client.defaults.adapter = async (config) => {
    sends += 1
    await gate
    return response(config)
  }
  const first = http.request('/items', 'POST', { id: 1 }, { duplicate: 'allow' })
  const second = http.request('/items', 'POST', { id: 1 }, { duplicate: 'allow' })
  release()
  await Promise.all([first, second])
  assert.equal(sends, 2)

  http.client.defaults.adapter = async (config) => {
    sends += 1
    throw new AxiosError('network', 'ERR_NETWORK', config)
  }
  await assert.rejects(http.request('/items', 'POST', { id: 1 }))
  await assert.rejects(http.request('/items', 'POST', { id: 1 }))
  assert.equal(sends, 4)
})

test('并发 401 只通知一次，超时与网络错误有明确提示', async () => {
  let unauthorized = 0
  let errors = 0
  const http = createHttpClient({
    baseURL: '/api',
    onUnauthorized: () => {
      unauthorized += 1
    },
    onError: () => {
      errors += 1
    }
  })
  http.client.defaults.adapter = async (config) => {
    throw new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, undefined, {
      data: { msg: '未认证' },
      status: 401,
      statusText: 'Unauthorized',
      headers: {},
      config
    })
  }
  const result = await Promise.allSettled([http.request('/a', 'GET'), http.request('/b', 'GET')])
  assert.equal(
    result.every((item) => item.status === 'rejected' && item.reason.status === 401),
    true
  )
  assert.equal(unauthorized, 1)
  assert.equal(errors, 2)
  assert.match(result[0].reason.message, /重新登录/)
  assert.match(toHttpError(new AxiosError('timeout', 'ECONNABORTED')).message, /超时/)
  assert.match(toHttpError(new AxiosError('network', 'ERR_NETWORK')).message, /网络/)
  assert.match(httpStatusMessage(403), /没有权限/)
  assert.match(httpStatusMessage(404), /不存在/)
  assert.match(httpStatusMessage(500), /服务器/)
})

test('公开请求可覆盖请求头，401 留给页面处理', async () => {
  let unauthorized = 0
  let received
  const http = createHttpClient({
    baseURL: '/api',
    getToken: () => 'stored-token',
    onUnauthorized: () => {
      unauthorized += 1
    }
  })
  http.client.defaults.adapter = async (config) => {
    received = config
    throw new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, undefined, {
      data: { msg: '令牌不能为空' },
      status: 401,
      statusText: 'Unauthorized',
      headers: {},
      config
    })
  }
  await assert.rejects(
    http.request('/code', 'GET', undefined, {
      skipAuth: true,
      headers: { Accept: 'application/json, text/plain' }
    }),
    (error) => error.status === 401
  )
  assert.equal(received.headers.Authorization, undefined)
  assert.equal(received.headers.Accept, 'application/json, text/plain')
  assert.equal(unauthorized, 0)

  await assert.rejects(http.request('/private'), (error) => error.status === 401)
  assert.equal(received.headers.Authorization, 'Bearer stored-token')
  assert.equal(unauthorized, 1)
})
