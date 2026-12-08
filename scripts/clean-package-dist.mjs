import { rmSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'

// 包产物先生成声明文件再运行 Vite；构建前清理，避免旧 JS 被一起发布。
const packageDir = process.cwd()
if (basename(dirname(packageDir)) !== 'packages') {
  throw new Error('只能在 packages 下的包目录执行产物清理')
}
rmSync(join(packageDir, 'dist'), { recursive: true, force: true })
