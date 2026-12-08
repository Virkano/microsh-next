import { readdirSync, readFileSync, statSync, utimesSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'

const distDir = resolve(process.cwd(), process.argv[2] || 'dist')
const appName = basename(dirname(distDir))
if (basename(distDir) !== 'dist' || !['shell', 'workspace'].includes(appName)) {
  throw new Error('压缩目标必须是 shell 或 workspace 的 dist 目录')
}

const compressible = /\.(?:html|css|js|mjs|json|svg|wasm|ttf)$/i
let fileCount = 0
let sourceBytes = 0
let gzipBytes = 0

function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const filename = join(directory, entry.name)
    if (entry.isDirectory()) {
      walk(filename)
      continue
    }
    if (!entry.isFile() || !compressible.test(entry.name)) continue
    const source = readFileSync(filename)
    if (source.length < 1024) continue
    const compressed = gzipSync(source, { level: 9, mtime: 0 })
    if (compressed.length >= source.length * 0.9) continue
    const output = `${filename}.gz`
    writeFileSync(output, compressed)
    const { atime, mtime } = statSync(filename)
    utimesSync(output, atime, mtime)
    fileCount += 1
    sourceBytes += source.length
    gzipBytes += compressed.length
  }
}

walk(distDir)
console.log(
  `${appName}: 生成 ${fileCount} 个 .gz 文件，${(sourceBytes / 1e6).toFixed(2)} MB → ${(gzipBytes / 1e6).toFixed(2)} MB`
)
