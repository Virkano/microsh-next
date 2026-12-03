import { discoverPages } from '@microsh/access'

/** Each views path is a local page route; RuoYi getRouters decides which are accessible. */
export const shellPages = discoverPages(import.meta.glob('./views/**/*.vue'))
for (const page of shellPages) {
  if (['/', '/login', '/forbidden'].includes(page.path)) throw new Error(`页面路径由主框架保留：${page.path}`)
}
