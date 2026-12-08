import { discoverPages } from '@microsh/core'

/** 页面专属的 components 是局部组件，不注册为路由；是否可访问由若依 getRouters 决定。 */
export const shellPages = discoverPages(
  import.meta.glob(['./views/**/*.vue', '!./views/**/components/**/*.vue'])
)
for (const page of shellPages) {
  if (['/', '/login', '/forbidden', '/403', '/404', '/500', '/changes'].includes(page.path))
    throw new Error(`页面路径由主框架保留：${page.path}`)
}
