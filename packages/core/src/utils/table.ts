/** 参考 art-pro 的响应适配器，将不同后端的分页字段归一化。 */
export interface PageResult<T> {
  rows: T[]
  total: number
  current?: number
  size?: number
}
export interface PageFieldMap {
  records?: readonly string[]
  total?: readonly string[]
  current?: readonly string[]
  size?: readonly string[]
}

const defaults = {
  records: ['rows', 'records', 'list', 'items', 'data'],
  total: ['total', 'count'],
  current: ['current', 'page', 'pageNum'],
  size: ['size', 'pageSize', 'limit']
} satisfies Required<PageFieldMap>

function firstValue(source: Record<string, unknown>, keys: readonly string[]): unknown {
  return keys.map((key) => source[key]).find((value) => value !== undefined)
}

export function normalizePageResult<T>(
  response: unknown,
  fields: PageFieldMap = {}
): PageResult<T> {
  if (Array.isArray(response)) return { rows: response as T[], total: response.length }
  if (!response || typeof response !== 'object') return { rows: [], total: 0 }
  const source = response as Record<string, unknown>
  const candidate = firstValue(source, fields.records ?? defaults.records)
  const nested =
    candidate && typeof candidate === 'object' && !Array.isArray(candidate)
      ? normalizePageResult<T>(candidate, fields)
      : null
  const rows = Array.isArray(candidate) ? (candidate as T[]) : (nested?.rows ?? [])
  const total = Number(
    firstValue(source, fields.total ?? defaults.total) ?? nested?.total ?? rows.length
  )
  const current = Number(firstValue(source, fields.current ?? defaults.current) ?? nested?.current)
  const size = Number(firstValue(source, fields.size ?? defaults.size) ?? nested?.size)
  return {
    rows,
    total: Number.isFinite(total) ? total : rows.length,
    ...(Number.isFinite(current) ? { current } : {}),
    ...(Number.isFinite(size) ? { size } : {})
  }
}
