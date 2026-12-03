/** Route files live under views: index.vue maps to its directory and [id].vue to :id. */
export function discoverPages<Loader>(files: Record<string, Loader>): { path: string; file: string; load: Loader }[] {
  const pages: { path: string; file: string; load: Loader }[] = []
  const paths = new Set<string>()
  for (const [file, load] of Object.entries(files)) {
    if (!file.startsWith('./views/') || !file.endsWith('.vue')) throw new Error(`页面文件不符合 views 规范：${file}`)
    const segments = file.slice('./views/'.length, -'.vue'.length).split('/')
    if (segments.at(-1) === 'index') segments.pop()
    const path = `/${segments.map(segment => {
      const parameter = /^\[([a-zA-Z][a-zA-Z0-9_]*)\]$/.exec(segment)
      if (parameter) return `:${parameter[1]}`
      if (!/^[a-z][a-z0-9-]*$/.test(segment)) throw new Error(`页面目录命名不合法：${file}`)
      return segment
    }).join('/')}`
    const signature = path.replace(/:[a-zA-Z][a-zA-Z0-9_]*/g, ':param')
    if (paths.has(signature)) throw new Error(`页面路由重复：${path}`)
    paths.add(signature)
    pages.push({ path, file, load })
  }
  return pages
}
