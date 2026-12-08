import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'

/** wangEditor 的代码高亮模块引用了未声明的全局 Prism，微前端沙箱内会抛错。 */
function scopeEditorPrism(): Plugin {
  let scoped = false
  return {
    name: 'scope-wangeditor-prism',
    enforce: 'pre',
    transform(source, id) {
      if (!id.includes('@wangeditor/editor/dist/index.esm.js')) return
      const marker = ';!function(e){var t=e.util.clone(e.languages.javascript)'
      if (source.split(marker).length !== 2)
        throw new Error('wangEditor 代码高亮包结构已变化，请重新核对 Prism 作用域修复')
      // Bge 是上游模块构造的 Prism 实例；其后的语法包错误地使用了未声明的全局变量。
      scoped = true
      return source.replace(marker, `;var Prism=Bge${marker}`)
    },
    generateBundle() {
      if (!scoped) throw new Error('没有处理 wangEditor 的 Prism 引用，请检查编辑器依赖的入口')
    }
  }
}

export default defineConfig({
  plugins: [scopeEditorPrism(), vue()],
  build: {
    emptyOutDir: false,
    lib: {
      entry: {
        index: 'src/index.ts',
        excel: 'src/excel.ts',
        editor: 'src/editor.ts',
        'file-viewer': 'src/file-viewer.ts'
      },
      formats: ['es'],
      cssFileName: 'art'
    },
    rolldownOptions: {
      external: [
        'vue',
        'element-plus',
        '@element-plus/icons-vue',
        '@microsh/core',
        '@iconify/vue',
        '@iconify-json/ri/icons.json',
        'qrcode.vue',
        'xlsx',
        /^highlight\.js\//,
        '@file-viewer/vue3',
        '@file-viewer/renderer-pdf',
        '@file-viewer/renderer-word',
        '@file-viewer/renderer-spreadsheet',
        '@file-viewer/renderer-presentation',
        '@file-viewer/renderer-ofd'
      ],
      output: { preserveModules: true, preserveModulesRoot: 'src' }
    }
  }
})
