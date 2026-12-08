import { reactive } from 'vue'
import { getDictDataByType } from '@/api/system/dict'
import { getAccessToken } from '@/api/token'
import type { Field } from './crud/schema'

export interface DictOption {
  label: string
  value: string | number
}

const options = reactive<Record<string, DictOption[]>>({})
const pending = new Map<string, Promise<void>>()
const loadedAt = new Map<string, number>()
const cacheDuration = 5 * 60 * 1000
let sessionToken = getAccessToken()
let generation = 0

/** 账号变化或字典被维护后清空内存缓存，旧请求不能覆盖新数据。 */
export function invalidateDictOptions(): void {
  generation += 1
  pending.clear()
  loadedAt.clear()
  for (const type of Object.keys(options)) delete options[type]
  sessionToken = getAccessToken()
}

export function optionsForField(field?: Field): DictOption[] {
  return field?.dictType ? options[field.dictType] || [] : field?.options || []
}

export async function loadDictOptions(types: string[]): Promise<void> {
  if (sessionToken !== getAccessToken()) invalidateDictOptions()
  await Promise.all(
    [...new Set(types)].map(async (type) => {
      if (Object.hasOwn(options, type) && Date.now() - (loadedAt.get(type) || 0) < cacheDuration)
        return
      const current = pending.get(type)
      if (current) return current
      const version = generation
      const request = getDictDataByType(type).then((result) => {
        if (!Array.isArray(result.data)) throw new Error(`字典 ${type} 的响应格式不正确`)
        if (version !== generation) return
        options[type] = result.data
          .filter((item) => item.status === '0')
          .sort((a, b) => Number(a.dictSort) - Number(b.dictSort))
          .map((item) => ({ label: item.dictLabel, value: String(item.dictValue) }))
        loadedAt.set(type, Date.now())
      })
      pending.set(type, request)
      try {
        await request
      } finally {
        if (pending.get(type) === request) pending.delete(type)
      }
    })
  )
}
