import type { RuoYiRoute } from '@microsh/core/ruoyi'
import { api, requestApi } from './client'

interface UserInfoResponse {
  code: number
  msg?: string
  user?: { userId: number | string; userName: string; nickName?: string }
  roles?: string[]
  permissions?: string[]
}

interface CaptchaResponse {
  code: number
  msg?: string
  captchaEnabled?: boolean
  uuid?: string
  img?: string
}

export const getCaptcha = () =>
  requestApi<CaptchaResponse>('/code', 'GET', undefined, {
    skipAuth: true,
    // 兼容旧网关仅按 text/plain 的 Accept 匹配 /code 路由；响应仍是 JSON。
    headers: { Accept: 'application/json, text/plain' }
  })

/** 登录后令牌尚未写入会话，当前请求显式携带刚取得的令牌。 */
export const getUserInfo = (token: string) =>
  requestApi<UserInfoResponse>('/system/user/getInfo', 'GET', undefined, {
    skipAuth: true,
    headers: { Authorization: `Bearer ${token}` }
  })

export const getAuthorizedRouters = () => api<RuoYiRoute[]>('/system/menu/getRouters')

export const loginRuoYi = (
  username: string,
  password: string,
  captcha?: { code: string; uuid: string }
) =>
  api<{ access_token?: string }>(
    '/auth/login',
    'POST',
    { username, password, ...captcha },
    { skipAuth: true }
  )

export const logoutRuoYi = (token: string) =>
  api('/auth/logout', 'DELETE', undefined, {
    skipAuth: true,
    headers: { Authorization: `Bearer ${token}` }
  })
