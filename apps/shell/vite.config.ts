import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import UnoCSS from 'unocss/vite'
import { fileURLToPath } from 'node:url'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiTarget = env.DEV_API_TARGET
  if (env.VITE_AUTH_MODE && !['ruoyi', 'demo'].includes(env.VITE_AUTH_MODE)) {
    throw new Error('VITE_AUTH_MODE 只能是 ruoyi 或 demo')
  }
  if (mode === 'production' && env.VITE_AUTH_MODE === 'demo') {
    throw new Error('生产构建不能使用 demo 登录模式')
  }
  if (apiTarget && !['http:', 'https:'].includes(new URL(apiTarget).protocol)) {
    throw new Error('DEV_API_TARGET 必须是 http(s) 地址')
  }

  return {
    plugins: [UnoCSS({ configFile: fileURLToPath(new URL('../../uno.config.ts', import.meta.url)) }), vue()],
    server: {
      port: 3000,
      strictPort: true,
      proxy: apiTarget
        ? { '/api': { target: apiTarget, changeOrigin: true, rewrite: path => path.replace(/^\/api/, '') } }
        : undefined
    },
    preview: { port: 4000, strictPort: true }
  }
})
