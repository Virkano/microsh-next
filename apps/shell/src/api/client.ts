import { createHttpClient, type HttpRequestConfig } from '@microsh/core/http'
import { clearAccessToken, getAccessToken } from './token'
import { validateApiResponse, type ApiResult } from './response'

/** 主应用配置网关、响应协议和登录失效处理；请求包本身不依赖这些业务约定。 */
const http = createHttpClient({
  baseURL: '/api',
  getToken: getAccessToken,
  validateResponse: validateApiResponse,
  onUnauthorized() {
    clearAccessToken()
    const current = `${location.pathname}${location.search}${location.hash}`
    const destination = new URL('/login', location.origin)
    destination.searchParams.set('reason', 'expired')
    if (location.pathname !== '/login') destination.searchParams.set('redirect', current)
    location.replace(`${destination.pathname}${destination.search}`)
  }
})

export type { ApiResult } from './response'
/** 接口文件可按请求覆盖认证、请求头、超时、去重、取消等选项。 */
export type ApiRequestConfig = HttpRequestConfig
export function query(params: Record<string, unknown>): string {
  const out = new URLSearchParams()
  for (const [key, value] of Object.entries(params))
    if (value !== '' && value !== null && value !== undefined) out.set(key, String(value))
  const text = out.toString()
  return text ? `?${text}` : ''
}
/** 返回接口原始响应，供 getInfo、验证码等非标准 data 结构使用。 */
export async function requestApi<T>(
  path: string,
  method = 'GET',
  body?: unknown,
  config: ApiRequestConfig = {}
): Promise<T> {
  const hasManualToken = config.headers && 'Authorization' in config.headers
  if (!config.skipAuth && !getAccessToken() && !hasManualToken)
    throw new Error('会话已失效，请重新登录')
  return http.request<T>(path, method, body, {
    ...config,
    headers: { 'Cache-Control': 'no-cache', ...config.headers }
  })
}

/** 常规接口统一返回若依 data/rows 结构。 */
export function api<T = unknown>(
  path: string,
  method = 'GET',
  body?: unknown,
  config: ApiRequestConfig = {}
): Promise<ApiResult<T>> {
  return requestApi<ApiResult<T>>(path, method, body, config)
}
