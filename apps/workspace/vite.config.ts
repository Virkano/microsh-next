import { defineConfig, loadEnv, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import UnoCSS from 'unocss/vite'
import { qiankun } from '@qiankunjs/bundler-plugin/vite'
import { fileViewerRenderers } from '@file-viewer/vite-plugin'
import { fileURLToPath } from 'node:url'

function preserveMicroEntry(): Plugin {
  let base = '/'
  return {
    name: 'preserve-micro-entry',
    apply: 'build',
    configResolved(config) {
      base = config.base
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, context) {
        const entry = Object.values(context.bundle || {}).find(
          (chunk) => chunk.type === 'chunk' && chunk.name === 'micro'
        )
        if (
          !entry ||
          entry.type !== 'chunk' ||
          !['bootstrap', 'mount', 'unmount'].every((name) => entry.exports.includes(name))
        ) {
          throw new Error('子应用构建入口缺少 qiankun 生命周期导出')
        }
        let replaced = false
        const result = html.replace(
          /<script\b[^>]*\bentry(?:=""|(?=[\s>]))[^>]*><\/script>/,
          (tag) => {
            replaced = true
            return tag.replace(/\bsrc="[^"]+"/, `src="${base}${entry.fileName}"`)
          }
        )
        if (!replaced) throw new Error('子应用 HTML 缺少 qiankun entry 脚本')
        return result
      }
    }
  }
}

function validSiteBase(value: string): boolean {
  return (
    /^\/[a-zA-Z0-9/_.-]+\/$/.test(value) &&
    !value.startsWith('//') &&
    !value.includes('/../') &&
    !value.includes('/./')
  )
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const appBase = env.APP_BASE || '/micro/workspace/v0.1.0/'
  if (!validSiteBase(appBase)) throw new Error('APP_BASE 必须是以 / 开始和结束的站内路径')
  const routeBase = env.VITE_STANDALONE_ROUTE_BASE || '/workspace/'
  if (!validSiteBase(routeBase))
    throw new Error('VITE_STANDALONE_ROUTE_BASE 必须是以 / 开始和结束的站内路径')
  return {
    base: mode === 'production' ? appBase : '/',
    resolve: {
      alias: [{ find: /^@\//, replacement: fileURLToPath(new URL('./src/', import.meta.url)) }]
    },
    plugins: [
      UnoCSS({ configFile: fileURLToPath(new URL('../../uno.config.ts', import.meta.url)) }),
      vue(),
      // 静态资源与 UI 包装配的五类渲染器保持一致；不自动注入到子应用入口。
      fileViewerRenderers({
        renderers: ['pdf', 'word', 'spreadsheet', 'presentation', 'ofd'],
        copyAssets: true,
        inject: false
      }),
      qiankun(),
      preserveMicroEntry()
    ],
    build: {
      rolldownOptions: {
        input: {
          index: fileURLToPath(new URL('./index.html', import.meta.url)),
          micro: fileURLToPath(new URL('./src/main.ts', import.meta.url))
        },
        preserveEntrySignatures: 'strict'
      }
    },
    server: { port: 3001, strictPort: true },
    preview: { port: 4001, strictPort: true }
  }
})
