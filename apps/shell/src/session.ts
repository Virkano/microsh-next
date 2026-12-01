import { shallowRef } from 'vue'
import type { Session } from '@microsh/contracts'

const DEMO_SESSION_KEY = 'microsh-demo-session'
export const currentSession = shallowRef<Session | null>(null)

export async function initializeSession(): Promise<void> {
  if (import.meta.env.DEV) {
    try {
      const saved = sessionStorage.getItem(DEMO_SESSION_KEY)
      currentSession.value = saved ? JSON.parse(saved) as Session : null
    } catch {
      sessionStorage.removeItem(DEMO_SESSION_KEY)
      currentSession.value = null
    }
    return
  }

  try {
    const response = await fetch('/api/session', { credentials: 'same-origin' })
    currentSession.value = response.ok ? await response.json() as Session : null
  } catch {
    currentSession.value = null
  }
}

export async function login(username: string, password: string): Promise<Session> {
  if (!username.trim() || !password.trim()) throw new Error('请输入账号和密码')

  if (import.meta.env.DEV) {
    const session: Session = {
      userId: `demo:${username.trim()}`,
      displayName: username.trim(),
      roles: ['demo']
    }
    sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session))
    currentSession.value = session
    return session
  }

  const response = await fetch('/api/session', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  })
  if (!response.ok) throw new Error('登录失败，请检查账号或稍后重试')
  const session = await response.json() as Session
  currentSession.value = session
  return session
}

export async function logout(): Promise<void> {
  if (import.meta.env.DEV) {
    sessionStorage.removeItem(DEMO_SESSION_KEY)
  } else {
    await fetch('/api/session', { method: 'DELETE', credentials: 'same-origin' })
  }
  currentSession.value = null
}
