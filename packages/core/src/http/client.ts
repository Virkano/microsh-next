import axios, {
  type AxiosError,
  type AxiosRequestConfig,
  type AxiosResponse,
  type InternalAxiosRequestConfig
} from 'axios'
import { HttpError, isHttpError } from '../utils/http.js'

export type HttpResponse = AxiosResponse

export type DuplicatePolicy = 'join' | 'reject' | 'allow'

/** 每次请求可覆盖重复请求策略；传入 signal 时默认独立发送，以保留调用者的取消语义。 */
export interface HttpRequestConfig extends AxiosRequestConfig {
  duplicate?: DuplicatePolicy
  dedupeKey?: string
  skipAuth?: boolean
  silent?: boolean
}

export interface HttpClientOptions {
  baseURL: string
  timeout?: number
  withCredentials?: boolean
  headers?: AxiosRequestConfig['headers']
  getToken?: () => string | null
  tokenHeader?: string
  tokenPrefix?: string
  duplicate?: { read?: DuplicatePolicy; write?: DuplicatePolicy }
  validateResponse?: (data: unknown, response: AxiosResponse) => void
  onRequest?: (
    config: InternalAxiosRequestConfig
  ) => InternalAxiosRequestConfig | Promise<InternalAxiosRequestConfig>
  onResponse?: (response: AxiosResponse) => AxiosResponse | Promise<AxiosResponse>
  onUnauthorized?: (error: HttpError) => void
  onError?: (error: HttpError) => void
}

const statusMessages: Record<number, string> = {
  400: '请求参数有误',
  401: '登录已过期，请重新登录',
  403: '没有权限执行此操作',
  404: '请求的资源不存在',
  408: '请求超时，请稍后重试',
  409: '数据发生冲突，请刷新后重试',
  413: '上传内容过大',
  422: '提交的数据校验失败',
  429: '请求过于频繁，请稍后重试',
  500: '服务器处理失败，请稍后重试',
  502: '网关连接失败，请稍后重试',
  503: '服务暂时不可用，请稍后重试',
  504: '网关响应超时，请稍后重试'
}

export function httpStatusMessage(status: number): string {
  return statusMessages[status] || `请求失败（HTTP ${status}）`
}

function isOpaqueBody(body: unknown): boolean {
  return (
    (typeof FormData !== 'undefined' && body instanceof FormData) ||
    (typeof Blob !== 'undefined' && body instanceof Blob) ||
    body instanceof ArrayBuffer
  )
}

function stableJson(value: unknown): string | null {
  try {
    return JSON.stringify(value, (_key, current: unknown) => {
      if (current instanceof URLSearchParams) return current.toString()
      if (
        current &&
        typeof current === 'object' &&
        !Array.isArray(current) &&
        Object.getPrototypeOf(current) === Object.prototype
      ) {
        return Object.fromEntries(
          Object.entries(current as Record<string, unknown>).sort(([left], [right]) =>
            left.localeCompare(right)
          )
        )
      }
      return current
    })
  } catch {
    return null
  }
}

function responseMessage(data: unknown): string | undefined {
  if (!data || typeof data !== 'object') return undefined
  const body = data as Record<string, unknown>
  const message = body.msg ?? body.message
  return typeof message === 'string' && message.trim() ? message : undefined
}

/** Axios 错误、网络异常和业务校验错误统一转换为可被页面读取的 HttpError。 */
export function toHttpError(cause: unknown): HttpError {
  if (isHttpError(cause)) return cause
  if (axios.isCancel(cause)) return new HttpError('请求已取消', { code: 'CANCELED' })
  if (axios.isAxiosError(cause)) {
    const error = cause as AxiosError
    const status = error.response?.status
    const data = error.response?.data
    const bodyCode =
      data && typeof data === 'object' ? (data as Record<string, unknown>).code : undefined
    const code =
      typeof bodyCode === 'string' || typeof bodyCode === 'number' ? bodyCode : error.code
    const message =
      error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT'
        ? '请求超时，请稍后重试'
        : status === 401
          ? httpStatusMessage(401)
          : responseMessage(data) ||
            (status ? httpStatusMessage(status) : '网络连接失败，请检查网络后重试')
    return new HttpError(message, {
      status,
      code,
      data,
      url: error.config?.url,
      method: error.config?.method
    })
  }
  return new HttpError(cause instanceof Error ? cause.message : '请求失败')
}

/** 通用请求实例：认证、响应校验和提示均通过配置注入，不绑定业务接口协议。 */
export function createHttpClient(options: HttpClientOptions) {
  const client = axios.create({
    baseURL: options.baseURL,
    timeout: options.timeout ?? 15_000,
    withCredentials: options.withCredentials ?? false,
    headers: { Accept: 'application/json', ...options.headers }
  })
  const pending = new Map<string, Promise<unknown>>()
  let lastUnauthorizedAt = 0

  client.interceptors.request.use(async (config) => {
    const request = config as InternalAxiosRequestConfig & HttpRequestConfig
    const token = request.skipAuth ? null : options.getToken?.()
    const header = options.tokenHeader ?? 'Authorization'
    if (token && !request.headers.has(header))
      request.headers.set(header, `${options.tokenPrefix ?? 'Bearer '}${token}`)
    return options.onRequest ? options.onRequest(request) : request
  })

  function rejectWith(error: unknown, config?: HttpRequestConfig): Promise<never> {
    const normalized = toHttpError(error)
    const now = Date.now()
    // 登录、验证码等公开请求的 401 交给调用页面处理，不触发会话过期跳转。
    if (normalized.status === 401 && !config?.skipAuth && now - lastUnauthorizedAt > 2_000) {
      lastUnauthorizedAt = now
      try {
        options.onUnauthorized?.(normalized)
      } catch {
        // 提示或跳转回调失败时，仍把原始请求错误交给调用方。
      }
    }
    if (normalized.code !== 'CANCELED' && !config?.silent) {
      try {
        options.onError?.(normalized)
      } catch {
        // 错误提示不应覆盖实际的请求失败原因。
      }
    }
    return Promise.reject(normalized)
  }

  client.interceptors.response.use(
    async (response) => {
      try {
        options.validateResponse?.(response.data, response)
        return options.onResponse ? await options.onResponse(response) : response
      } catch (error) {
        return rejectWith(error, response.config as HttpRequestConfig)
      }
    },
    (error: unknown) => rejectWith(error, axios.isAxiosError(error) ? error.config : undefined)
  )

  function request<T = unknown>(
    path: string,
    method = 'GET',
    body?: unknown,
    config: HttpRequestConfig = {}
  ): Promise<T> {
    const verb = method.toUpperCase()
    const isRead = verb === 'GET' || verb === 'HEAD'
    const policy =
      config.duplicate ??
      (config.signal
        ? 'allow'
        : isRead
          ? (options.duplicate?.read ?? 'join')
          : (options.duplicate?.write ?? 'reject'))
    const fingerprint =
      config.dedupeKey ||
      (isOpaqueBody(body)
        ? null
        : stableJson({
            method: verb,
            path,
            params: config.params,
            body,
            responseType: config.responseType,
            token: config.skipAuth ? null : options.getToken?.(),
            authorization:
              config.headers && 'Authorization' in config.headers
                ? config.headers.Authorization
                : undefined
          }))
    const key = policy === 'allow' ? null : fingerprint
    if (key && pending.has(key)) {
      if (policy === 'join') return pending.get(key) as Promise<T>
      return Promise.reject(
        new HttpError('请求正在处理，请勿重复提交', { code: 'DUPLICATE_REQUEST' })
      )
    }
    const task = client
      .request<T>({ ...config, url: path, method: verb, data: body })
      .then((response) => response.data)
      .finally(() => {
        if (key && pending.get(key) === task) pending.delete(key)
      })
    if (key) pending.set(key, task)
    return task
  }

  return { client, request }
}
