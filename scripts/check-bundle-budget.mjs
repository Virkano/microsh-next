import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const budgets = {
  shell: { initial: 420_000, entryJs: 80_000, largestInitialJs: 205_000 },
  workspace: { initial: 470_000, largestInitialJs: 280_000 }
}
let failed = false

function sizeForTransfer(filename) {
  const compressed = `${filename}.gz`
  return existsSync(compressed) ? statSync(compressed).size : statSync(filename).size
}

for (const [appName, budget] of Object.entries(budgets)) {
  const dist = join(root, 'apps', appName, 'dist')
  const html = readFileSync(join(dist, 'index.html'), 'utf8')
  const referenced = [
    ...new Set([...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map((match) => match[1]))
  ]
  const assets = referenced
    .filter((url) => url.includes('/assets/'))
    .map((url) => join(dist, 'assets', url.split('/assets/')[1]))
    .filter(existsSync)
  const total = assets.reduce((size, filename) => size + sizeForTransfer(filename), 0)
  const scripts = assets.filter((filename) => filename.endsWith('.js'))
  const largest = Math.max(0, ...scripts.map(sizeForTransfer))
  const entry = scripts.find((filename) => /^index-/.test(basename(filename)))
  const entrySize = entry ? sizeForTransfer(entry) : 0
  const values = { initial: total, entryJs: entrySize, largestInitialJs: largest }
  for (const [key, limit] of Object.entries(budget)) {
    const current = values[key]
    const passed = current <= limit
    console.log(
      `${appName} ${key}: ${(current / 1000).toFixed(1)} KB / ${(limit / 1000).toFixed(1)} KB ${passed ? '✓' : '超限'}`
    )
    if (!passed) failed = true
  }
  const gzipFiles = readdirSync(dist, { recursive: true }).filter((filename) =>
    String(filename).endsWith('.gz')
  ).length
  if (!gzipFiles) {
    console.error(`${appName}: 没有生成 gzip 产物`)
    failed = true
  }
}

if (failed) process.exitCode = 1
