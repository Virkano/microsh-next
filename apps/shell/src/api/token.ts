/** 访问令牌的唯一存储入口，读取时迁移旧键，避免升级后强制用户重新登录。 */
export const ACCESS_TOKEN_KEY = 'microsh-access-token'
const LEGACY_TOKEN_KEY = 'microsh-ruoyi-token'
export const AUTH_EXPIRED_KEY = 'microsh-auth-expired'

export function getAccessToken(): string | null {
  const token = sessionStorage.getItem(ACCESS_TOKEN_KEY)
  if (token) return token
  const legacy = sessionStorage.getItem(LEGACY_TOKEN_KEY)
  if (legacy) saveAccessToken(legacy)
  return legacy
}

export function saveAccessToken(token: string): void {
  sessionStorage.setItem(ACCESS_TOKEN_KEY, token)
  sessionStorage.removeItem(LEGACY_TOKEN_KEY)
}

export function clearAccessToken(): void {
  sessionStorage.removeItem(ACCESS_TOKEN_KEY)
  sessionStorage.removeItem(LEGACY_TOKEN_KEY)
}
