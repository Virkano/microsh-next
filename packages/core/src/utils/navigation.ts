/** 判断菜单地址是否属于 HTTP 外链；其他协议必须由业务显式处理。 */
export function isExternalUrl(path: string): boolean {
  return /^https?:\/\//i.test(path)
}

export function isIframeRoute(path: string): boolean {
  return path.startsWith('/outside/iframe/')
}

export function openExternalLink(url: string, opener: Window = window): Window | null {
  if (!isExternalUrl(url)) throw new Error('只允许打开 HTTP 或 HTTPS 外链')
  const target = new URL(url)
  if (!['http:', 'https:'].includes(target.protocol)) throw new Error('不支持的外链协议')
  return opener.open(target.href, '_blank', 'noopener,noreferrer')
}

export function firstNavigablePath<T extends { path: string; children?: T[] }>(
  items: readonly T[]
): string | null {
  for (const item of items) {
    if (item.children?.length) {
      const child = firstNavigablePath(item.children)
      if (child) return child
    }
    if (item.path && item.path !== '#') return item.path
  }
  return null
}
