export type TreeRow = Record<string, unknown>

/** 从平铺列表构造树，同时保留原有行字段。 */
export function makeTree<T extends TreeRow>(
  items: T[],
  idKey: string,
  labelKey: string,
  parentKey = 'parentId'
): (T & { id: unknown; value: unknown; label: unknown; children: T[] })[] {
  const byId = new Map<string, T & { id: unknown; value: unknown; label: unknown; children: T[] }>()
  for (const item of items)
    byId.set(String(item[idKey]), {
      ...item,
      id: item[idKey],
      value: item[idKey],
      label: item[labelKey],
      children: []
    })
  const roots: Array<T & { id: unknown; value: unknown; label: unknown; children: T[] }> = []
  for (const item of byId.values()) {
    const parent = byId.get(String(item[parentKey]))
    if (parent && parent !== item) parent.children.push(item)
    else roots.push(item)
  }
  return roots
}

/** 保留命中节点的祖先，便于部门树和菜单树过滤。 */
export function filterTree<T extends TreeRow>(items: T[], matches: (item: T) => boolean): T[] {
  return items.flatMap((item) => {
    const children = filterTree((item.children as T[] | undefined) ?? [], matches)
    if (!matches(item) && !children.length) return []
    return [{ ...item, children: matches(item) ? item.children : children }]
  })
}
