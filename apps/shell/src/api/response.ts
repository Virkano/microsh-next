import { HttpError } from '@microsh/core'
import { httpStatusMessage, type HttpResponse } from '@microsh/core/http'

/** 当前后端的响应格式只在应用 API 层解析，请求包不依赖业务协议。 */
export interface ApiResult<T = unknown> {
  code: number
  msg?: string
  data?: T
  rows?: T[]
  total?: number
  [key: string]: unknown
}

export function validateApiResponse(data: unknown, response: HttpResponse): void {
  if (response.config.responseType === 'blob' || response.config.responseType === 'arraybuffer')
    return
  const result = data as Partial<ApiResult> | null
  if (result?.code === 200) return
  const code = result?.code
  const status = typeof code === 'number' && code >= 400 && code <= 599 ? code : undefined
  throw new HttpError(result?.msg || httpStatusMessage(status ?? response.status), {
    status,
    code,
    data,
    url: response.config.url,
    method: response.config.method
  })
}
