import { api } from '../client'

export const clearSystemLogs = (base: string) => api(`${base}/clean`, 'DELETE')
