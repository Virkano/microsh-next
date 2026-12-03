export type AdminRow = Record<string, unknown>;

export function makeTree(
  items: AdminRow[],
  idKey: string,
  labelKey: string,
  parentKey = "parentId",
): AdminRow[] {
  const byId = new Map<string, AdminRow>(
    items.map((item) => [
      String(item[idKey]),
      {
        ...item,
        id: item[idKey],
        value: item[idKey],
        label: item[labelKey],
        children: [] as AdminRow[],
      },
    ]),
  );
  const roots: AdminRow[] = [];
  for (const item of byId.values()) {
    const parent = byId.get(String(item[parentKey]));
    if (parent && parent !== item) (parent.children as AdminRow[]).push(item);
    else roots.push(item);
  }
  return roots;
}

export function filterTree(
  items: AdminRow[],
  matches: (item: AdminRow) => boolean,
): AdminRow[] {
  return items.flatMap((item) => {
    const children = filterTree(
      (item.children as AdminRow[] | undefined) || [],
      matches,
    );
    if (!matches(item) && !children.length) return [];
    return [{ ...item, children: matches(item) ? item.children : children }];
  });
}
