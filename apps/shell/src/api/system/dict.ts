import { api } from '../client'

/** 字典数据由后端缓存维护；此接口不要求字典管理权限，普通页面也可读取。 */
export interface DictData {
  dictLabel: string
  dictValue: string
  dictSort: number
  status: string
}

export const getDictDataByType = (dictType: string) =>
  api<DictData[]>(`/system/dict/data/type/${encodeURIComponent(dictType)}`)
