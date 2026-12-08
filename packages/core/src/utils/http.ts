/** 不绑定 Axios 或 UI 提示库，供主应用和子应用按自己的网络层接入。 */
export interface HttpErrorDetails {
  status?: number
  code?: number | string
  data?: unknown
  url?: string
  method?: string
}

export class HttpError extends Error {
  readonly status?: number
  readonly code?: number | string
  readonly data?: unknown
  readonly url?: string
  readonly method?: string
  readonly timestamp = new Date().toISOString()

  constructor(message: string, details: HttpErrorDetails = {}) {
    super(message)
    this.name = 'HttpError'
    Object.assign(this, details)
  }
}

export function isHttpError(error: unknown): error is HttpError {
  return error instanceof HttpError
}

export function normalizeHttpError(error: unknown, fallback = '请求失败'): HttpError {
  if (isHttpError(error)) return error
  if (error && typeof error === 'object') {
    const value = error as Record<string, unknown>
    const response = value.response as Record<string, unknown> | undefined
    const body = response?.data as Record<string, unknown> | undefined
    const config = value.config as Record<string, unknown> | undefined
    const message = String(body?.msg ?? body?.message ?? value.message ?? fallback)
    return new HttpError(message, {
      status: typeof response?.status === 'number' ? response.status : undefined,
      code:
        typeof body?.code === 'number' || typeof body?.code === 'string' ? body.code : undefined,
      data: body?.data,
      url: typeof config?.url === 'string' ? config.url : undefined,
      method: typeof config?.method === 'string' ? config.method : undefined
    })
  }
  return new HttpError(typeof error === 'string' ? error : fallback)
}
