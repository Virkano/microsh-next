import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import prettier from 'prettier'

// 仅遍历应用和公共包的源码，构建产物与依赖由各自的工具生成。
const roots = ['apps', 'packages']
const ignoredDirectories = new Set(['node_modules', 'dist'])
const extensions = new Set(['.css', '.scss', '.vue'])
const options = { printWidth: 100, tabWidth: 2, useTabs: false, singleQuote: true }
let formattedFiles = 0

async function* sourceFiles(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name)
    if (entry.isDirectory() && !ignoredDirectories.has(entry.name)) yield* sourceFiles(file)
    else if (entry.isFile() && extensions.has(path.extname(entry.name))) yield file
  }
}

async function formatVueStyles(source) {
  const styleBlock = /(<style\b[^>]*>)([\s\S]*?)(<\/style>)/g
  let result = ''
  let previousEnd = 0
  for (const match of source.matchAll(styleBlock)) {
    const [block, opening, content, closing] = match
    const parser = /\blang=["']scss["']/.test(opening) ? 'scss' : 'css'
    const formatted = await prettier.format(content.trim(), { ...options, parser })
    result +=
      source.slice(previousEnd, match.index) + opening + '\n' + formatted.trimEnd() + '\n' + closing
    previousEnd = match.index + block.length
  }
  return result + source.slice(previousEnd)
}

for (const root of roots) {
  for await (const file of sourceFiles(root)) {
    const original = await readFile(file, 'utf8')
    const formatted = file.endsWith('.vue')
      ? await formatVueStyles(original)
      : await prettier.format(original, { ...options, filepath: file })
    if (formatted !== original) {
      await writeFile(file, formatted)
      formattedFiles++
    }
  }
}

console.log(`已格式化 ${formattedFiles} 个样式文件或 Vue 样式块`)
