import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { qiankun } from '@qiankunjs/bundler-plugin/vite'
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
          chunk => chunk.type === 'chunk' && chunk.name === 'micro'
        )
        if (!entry || entry.type !== 'chunk' || !['bootstrap', 'mount', 'unmount'].every(name => entry.exports.includes(name))) {
          throw new Error('子应用构建入口缺少 qiankun 生命周期导出')
        }
        let replaced = false
        const result = html.replace(/<script\b[^>]*\bentry(?:=""|(?=[\s>]))[^>]*><\/script>/, tag => {
          replaced = true
          return tag.replace(/\bsrc="[^"]+"/, `src="${base}${entry.fileName}"`)
        })
        if (!replaced) throw new Error('子应用 HTML 缺少 qiankun entry 脚本')
        return result
      }
    }
  }
}

export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? process.env.APP_BASE || '/micro/workspace/v0.1.0/' : '/',
  plugins: [vue(), qiankun(), preserveMicroEntry()],
  build: { rolldownOptions: {
    input: {
      index: fileURLToPath(new URL('./index.html', import.meta.url)),
      micro: fileURLToPath(new URL('./src/main.ts', import.meta.url))
    },
    preserveEntrySignatures: 'strict'
  } },
  server: { port: 3001, strictPort: true },
  preview: { port: 4001, strictPort: true }
}))
