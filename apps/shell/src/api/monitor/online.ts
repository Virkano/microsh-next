import { api } from '../client'

export const disconnectUser = (tokenId: unknown) => api(`/system/online/${tokenId}`, 'DELETE')
