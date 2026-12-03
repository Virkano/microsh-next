import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'DEV_')

  return {
    plugins: [vue()],
    server: {
      port: 3000,
      strictPort: true,
      proxy: env.DEV_API_TARGET
        ? { '/api': { target: env.DEV_API_TARGET, changeOrigin: true, rewrite: path => path.replace(/^\/api/, '') } }
        : undefined
    },
    preview: { port: 4000, strictPort: true }
  }
})
