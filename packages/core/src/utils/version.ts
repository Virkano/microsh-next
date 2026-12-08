/** 参考 art-pro 升级日志的版本比较，使用数值段比较避免字符串顺序错误。 */
export function compareVersions(left: string, right: string): number {
  const parse = (value: string) =>
    value
      .replace(/^v/i, '')
      .split(/[.-]/)
      .map((part) => (/^\d+$/.test(part) ? Number(part) : part))
  const a = parse(left)
  const b = parse(right)
  for (let index = 0; index < Math.max(a.length, b.length); index++) {
    const one = a[index] ?? 0
    const two = b[index] ?? 0
    if (one === two) continue
    if (typeof one === 'number' && typeof two === 'number') return Math.sign(one - two)
    if (typeof one === 'number') return 1
    if (typeof two === 'number') return -1
    return String(one).localeCompare(String(two))
  }
  return 0
}

export function isNewerVersion(current: string, previous: string | null): boolean {
  return previous !== null && compareVersions(current, previous) > 0
}
