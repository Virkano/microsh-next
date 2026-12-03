import { shallowRef } from 'vue'
import type { AccessSnapshot, AppManifest, Session } from '@microsh/contracts'
import { buildAccess, type RuoYiRoute } from '@microsh/access'
import { clearWorkTabs } from '@microsh/layout'
import { shellPages } from './page-routes'

const DEMO_SESSION_KEY = 'microsh-demo-session'
const RUOYI_TOKEN_KEY = 'microsh-ruoyi-token'

export function ruoyiToken(): string | null { return sessionStorage.getItem(RUOYI_TOKEN_KEY) }

export const isDemoMode = import.meta.env.DEV && import.meta.env.VITE_AUTH_MODE !== 'ruoyi'
export const currentSession = shallowRef<Session | null>(null)
export const currentAccess = shallowRef<AccessSnapshot>({ menus: [], routes: [], roles: [], permissions: [] })

interface RuoYiResult<T> {
  code: number
  msg?: string
  data?: T
}

interface RuoYiUserInfo {
  code: number
  msg?: string
  user?: {
    userId: number | string
    userName: string
    nickName?: string
  }
  roles?: string[]
  permissions?: string[]
}

export interface Captcha {
  enabled: boolean
  uuid?: string
  image?: string
}

export async function loadCaptcha(): Promise<Captcha> {
  if (isDemoMode) return { enabled: false }

  const response = await fetch('/api/code', { cache: 'no-store' })
  if (!response.ok) throw new Error('验证码加载失败，请检查若依网关是否启动')
  const result = await response.json() as {
    code: number
    msg?: string
    captchaEnabled?: boolean
    uuid?: string
    img?: string
  }
  if (result.code !== 200) throw new Error(result.msg || '验证码加载失败')
  if (result.captchaEnabled && (!result.uuid || !result.img)) throw new Error('验证码响应缺少图片或编号')
  return { enabled: Boolean(result.captchaEnabled), uuid: result.uuid, image: result.img }
}

async function fetchRuoYiSession(token: string): Promise<Session> {
  const response = await fetch('/api/system/user/getInfo', {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store'
  })
  if (!response.ok) throw new Error('用户会话已失效')
  const result = await response.json() as RuoYiUserInfo
  if (result.code !== 200 || !result.user) throw new Error(result.msg || '用户信息加载失败')

  return {
    userId: String(result.user.userId),
    displayName: result.user.nickName || result.user.userName,
    roles: Array.isArray(result.roles) ? result.roles : [],
    permissions: Array.isArray(result.permissions) ? result.permissions : []
  }
}

export async function loadAccess(manifest: AppManifest): Promise<void> {
  const session = currentSession.value
  if (!session) {
    currentAccess.value = { menus: [], routes: [], roles: [], permissions: [] }
    return
  }
  if (isDemoMode) {
    currentAccess.value = buildAccess([], shellPages, manifest, session, true)
    return
  }
  const token = sessionStorage.getItem(RUOYI_TOKEN_KEY)
  if (!token) throw new Error('用户会话已失效')
  const response = await fetch('/api/system/menu/getRouters', {
    headers: { Authorization: `Bearer ${token}` }, cache: 'no-store'
  })
  if (!response.ok) throw new Error('菜单与权限加载失败')
  const result = await response.json() as RuoYiResult<RuoYiRoute[]>
  if (result.code !== 200 || !Array.isArray(result.data)) throw new Error(result.msg || '菜单与权限加载失败')
  currentAccess.value = buildAccess(result.data, shellPages, manifest, session)
}

export async function initializeSession(): Promise<void> {
  if (isDemoMode) {
    try {
      const saved = sessionStorage.getItem(DEMO_SESSION_KEY)
      if (!saved) {
        currentSession.value = null
      } else {
        const parsed = JSON.parse(saved) as Partial<Session>
        currentSession.value = typeof parsed.userId === 'string' && typeof parsed.displayName === 'string'
          ? { userId: parsed.userId, displayName: parsed.displayName, roles: Array.isArray(parsed.roles) ? parsed.roles : ['demo'], permissions: ['*:*:*'] }
          : null
      }
    } catch {
      sessionStorage.removeItem(DEMO_SESSION_KEY)
      currentSession.value = null
    }
    return
  }

  const token = sessionStorage.getItem(RUOYI_TOKEN_KEY)
  if (!token) {
    clearWorkTabs()
    currentSession.value = null
    return
  }
  try {
    currentSession.value = await fetchRuoYiSession(token)
  } catch {
    sessionStorage.removeItem(RUOYI_TOKEN_KEY)
    clearWorkTabs()
    currentSession.value = null
  }
}

export async function login(username: string, password: string, captcha?: { code: string; uuid: string }): Promise<Session> {
  if (!username.trim() || !password.trim()) throw new Error('请输入账号和密码')

  if (isDemoMode) {
    const session: Session = {
      userId: `demo:${username.trim()}`,
      displayName: username.trim(),
      roles: ['demo'],
      permissions: ['*:*:*']
    }
    sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session))
    clearWorkTabs()
    currentSession.value = session
    return session
  }

  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, ...captcha })
  })
  const result = await response.json() as RuoYiResult<{ access_token?: string }>
  const token = result.data?.access_token
  if (!response.ok || result.code !== 200 || !token) throw new Error(result.msg || '登录失败，请检查账号、密码和验证码')

  try {
    const session = await fetchRuoYiSession(token)
    sessionStorage.setItem(RUOYI_TOKEN_KEY, token)
    clearWorkTabs()
    currentSession.value = session
    return session
  } catch (error) {
    sessionStorage.removeItem(RUOYI_TOKEN_KEY)
    throw error
  }
}

export async function logout(): Promise<void> {
  if (isDemoMode) {
    sessionStorage.removeItem(DEMO_SESSION_KEY)
    clearWorkTabs()
    currentSession.value = null
    currentAccess.value = { menus: [], routes: [], roles: [], permissions: [] }
    return
  }

  const token = sessionStorage.getItem(RUOYI_TOKEN_KEY)
  try {
    if (token) {
      await fetch('/api/auth/logout', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
    }
  } finally {
    sessionStorage.removeItem(RUOYI_TOKEN_KEY)
    clearWorkTabs()
    currentSession.value = null
    currentAccess.value = { menus: [], routes: [], roles: [], permissions: [] }
  }
}
