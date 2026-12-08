import { api } from '../client'

export const updateUserPassword = (userId: unknown, password: string) =>
  api('/system/user/resetPwd', 'PUT', { userId, password })
