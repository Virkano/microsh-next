/** 参考 art-pro utils/ui/colors，移除 Pinia 和 Element Plus 依赖后保留纯颜色运算。 */
export type RGB = [red: number, green: number, blue: number]

export function hexToRgb(hex: string): RGB {
  const value = hex.trim().replace(/^#/, '')
  if (!/^(?:[a-f\d]{3}|[a-f\d]{6})$/i.test(value)) throw new Error('无效的十六进制颜色')
  const full = value.length === 3 ? [...value].map((char) => char + char).join('') : value
  return [0, 2, 4].map((index) => Number.parseInt(full.slice(index, index + 2), 16)) as RGB
}

export function rgbToHex(red: number, green: number, blue: number): string {
  const values = [red, green, blue]
  if (values.some((value) => !Number.isInteger(value) || value < 0 || value > 255))
    throw new Error('RGB 通道必须为 0～255 的整数')
  return `#${values.map((value) => value.toString(16).padStart(2, '0')).join('')}`
}

export function hexToRgba(
  hex: string,
  opacity: number
): { red: number; green: number; blue: number; rgba: string } {
  const [red, green, blue] = hexToRgb(hex)
  const alpha = Math.max(0, Math.min(1, Number.isFinite(opacity) ? opacity : 1))
  return { red, green, blue, rgba: `rgba(${red}, ${green}, ${blue}, ${alpha})` }
}

export function colourBlend(from: string, to: string, ratio: number): string {
  const start = hexToRgb(from)
  const end = hexToRgb(to)
  const weight = Math.max(0, Math.min(1, ratio))
  return rgbToHex(
    ...(start.map((value, index) => Math.round(value + (end[index]! - value) * weight)) as RGB)
  )
}

export function getLightColor(color: string, level: number): string {
  return colourBlend(color, '#fff', level)
}
export function getDarkColor(color: string, level: number): string {
  return colourBlend(color, '#000', level)
}

/** 生成 Element Plus 主题色阶；应用可按需写入自己的根元素。 */
export function createThemePalette(color: string): Record<string, string> {
  const palette: Record<string, string> = { '--el-color-primary': rgbToHex(...hexToRgb(color)) }
  for (let level = 1; level <= 9; level++)
    palette[`--el-color-primary-light-${level}`] = getLightColor(color, level / 10)
  palette['--el-color-primary-dark-2'] = getDarkColor(color, 0.2)
  return palette
}

export function applyThemePalette(
  color: string,
  root: HTMLElement = document.documentElement
): void {
  for (const [name, value] of Object.entries(createThemePalette(color)))
    root.style.setProperty(name, value)
}

export function getCssVar(name: string, root?: Element): string {
  if (typeof window === 'undefined') return ''
  return getComputedStyle(root ?? document.documentElement)
    .getPropertyValue(name)
    .trim()
}
