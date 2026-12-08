import { storeToRefs } from 'pinia'
import type { AppManifest, Session } from '@microsh/core'
import { isHttpError } from '@microsh/core'
import { buildAccess } from '@microsh/core/ruoyi'
import { clearWorkTabs } from '@microsh/layout'
import { getCaptcha, getUserInfo, getAuthorizedRouters, loginRuoYi, logoutRuoYi } from './api/auth'
import { AUTH_EXPIRED_KEY, clearAccessToken, getAccessToken, saveAccessToken } from './api/token'
import { shellPages } from './page-routes'
import { platformPinia, useSessionStore } from './stores/platform'

const DEMO_SESSION_KEY = 'microsh-demo-session'

export const isDemoMode = import.meta.env.DEV && import.meta.env.VITE_AUTH_MODE === 'demo'
export const { currentSession, currentAccess } = storeToRefs(useSessionStore(platformPinia))

export interface Captcha {
  enabled: boolean
  uuid?: string
  image?: string
}

export async function loadCaptcha(): Promise<Captcha> {
  if (isDemoMode) return { enabled: false }

  const result = await getCaptcha()
  if (result.captchaEnabled && (!result.uuid || !result.img))
    throw new Error('验证码响应缺少图片或编号')
  return { enabled: Boolean(result.captchaEnabled), uuid: result.uuid, image: result.img }
}

async function fetchRuoYiSession(token: string): Promise<Session> {
  const result = await getUserInfo(token)
  if (!result.user) throw new Error(result.msg || '用户信息加载失败')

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
  const token = getAccessToken()
  if (!token) throw new Error('用户会话已失效')
  const result = await getAuthorizedRouters()
  if (!Array.isArray(result.data)) throw new Error(result.msg || '菜单与权限加载失败')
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
        currentSession.value =
          typeof parsed.userId === 'string' && typeof parsed.displayName === 'string'
            ? {
                userId: parsed.userId,
                displayName: parsed.displayName,
                roles: Array.isArray(parsed.roles) ? parsed.roles : ['demo'],
                permissions: ['*:*:*']
              }
            : null
      }
    } catch {
      sessionStorage.removeItem(DEMO_SESSION_KEY)
      currentSession.value = null
    }
    return
  }

  const token = getAccessToken()
  if (!token) {
    clearWorkTabs()
    currentSession.value = null
    return
  }
  try {
    currentSession.value = await fetchRuoYiSession(token)
  } catch (error) {
    // 只有明确的 401 才删除令牌；断网和服务端故障保留会话供重试。
    if (!isHttpError(error) || error.status !== 401) throw error
    sessionStorage.setItem(AUTH_EXPIRED_KEY, '1')
    clearAccessToken()
    clearWorkTabs()
    currentSession.value = null
  }
}

export async function login(
  username: string,
  password: string,
  captcha?: { code: string; uuid: string }
): Promise<Session> {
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

  const result = await loginRuoYi(username, password, captcha)
  const token = result.data?.access_token
  if (!token) throw new Error(result.msg || '登录失败，请检查账号、密码和验证码')

  try {
    const session = await fetchRuoYiSession(token)
    saveAccessToken(token)
    clearWorkTabs()
    currentSession.value = session
    return session
  } catch (error) {
    clearAccessToken()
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

  const token = getAccessToken()
  try {
    if (token) {
      await logoutRuoYi(token)
    }
  } finally {
    clearAccessToken()
    clearWorkTabs()
    currentSession.value = null
    currentAccess.value = { menus: [], routes: [], roles: [], permissions: [] }
  }
}
