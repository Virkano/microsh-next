import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  build: {
    emptyOutDir: false,
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index', cssFileName: 'art' },
    rolldownOptions: { external: ['vue', 'element-plus', '@element-plus/icons-vue', '@microsh/config'] }
  }
})
