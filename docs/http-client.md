# 通用 HTTP 请求包

`@microsh/core/http` 提供不绑定业务协议的 Axios 实例工厂。主应用在 `apps/shell/src/api/client.ts` 注入网关地址、令牌获取方式、响应校验和 401 跳转；接口方法留在 `apps/shell/src/api/`。子应用可用自己的配置创建独立实例。

## 默认行为

- 基础配置：`baseURL`、15 秒超时、JSON 接受头；`withCredentials`、默认头、令牌头与前缀可配置。
- 请求拦截器：按需注入令牌，保留调用方显式设置的 `Authorization`；可用 `skipAuth` 跳过。`onRequest` 可添加请求标识、语言等应用级头。
- 响应拦截器：可由应用提供 `validateResponse` 校验业务响应，包负责统一抛出 `HttpError`；`onResponse` 可追加应用级处理。
- 错误处理：HTTP 400、401、403、404、408、409、413、422、429、500、502、503、504 有明确中文提示；超时、断网和取消请求分别处理。`onUnauthorized` 对并发 401 在短时间内只触发一次；`onError` 可接入应用自己的提示组件。
- 重复请求：相同的并发 GET/HEAD 复用一个 Promise；相同的并发 POST/PUT/PATCH/DELETE 拒绝第二次，错误码为 `DUPLICATE_REQUEST`。请求完成或失败后立即解除占用。
- 取消与特殊场景：支持 Axios 的 `signal`、上传进度和响应类型；带 `signal` 的请求默认独立发送。`FormData`、`Blob`、`ArrayBuffer` 默认不按内容去重，可通过 `dedupeKey` 指定业务键。

```ts
import { createHttpClient } from '@microsh/core/http'

const http = createHttpClient({
  baseURL: '/api',
  getToken: () => sessionStorage.getItem('access-token'),
  validateResponse(data) {
    // 在应用层判断后端响应协议；请求包不限定字段和成功码。
  },
  onUnauthorized() {
    // 清理当前应用的会话，再跳转到登录页。
  }
})

await http.request('/items', 'GET')
await http.request('/items', 'POST', { name: '示例' })
await http.request('/items', 'POST', { name: '示例' }, { duplicate: 'allow' })
await http.request('/search', 'GET', undefined, { signal: controller.signal })
```

单次请求可用 `duplicate: 'join' | 'reject' | 'allow'` 覆盖默认策略，或用 `silent: true` 跳过全局 `onError`。请求包不自动重试写入操作，避免产生重复数据。主应用的 401 处理会清理令牌、保留原页面地址并在登录页展示“登录已过期，请重新登录”；其他错误由页面现有的错误提示展示，避免同时出现两份提示。

## 主应用接口级配置

`apps/shell/src/api/client.ts` 的 `api(path, method, body, config)` 将第四个参数传入请求包。每个 `api/` 文件可单独设置 `skipAuth`、`headers`、`timeout`、`params`、`signal`、`duplicate` 等，无需修改全局客户端。公开接口的 401 由调用页面处理，不会触发会话失效跳转。对于验证码、用户信息等字段不在 `data` 内的响应，使用同文件的 `requestApi<Response>()`。

```ts
import { api, requestApi } from '@/api/client'

export const getCaptcha = () =>
  requestApi<CaptchaResponse>('/code', 'GET', undefined, {
    skipAuth: true,
    headers: { Accept: 'application/json, text/plain' }
  })

export const getReport = (signal?: AbortSignal) =>
  api<Report>('/reports/current', 'GET', undefined, {
    timeout: 30_000,
    signal,
    headers: { 'X-Report-Source': 'dashboard' }
  })
```

`skipAuth: true` 表示不自动添加当前会话的令牌；如接口要求显式令牌，仍可在该请求的 `headers.Authorization` 中提供。
