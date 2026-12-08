/** 参考 art-pro utils/form，校验规则与响应式栅格计算不依赖应用状态。 */
export type ResponsiveBreakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type PasswordStrength = 'weak' | 'medium' | 'strong'

export function trimSpaces(value: string): string {
  return value.trim()
}
export function validatePhone(value: string): boolean {
  return /^1[3-9]\d{9}$/.test(trimSpaces(value))
}
export function validateTelPhone(value: string): boolean {
  return /^(?:0\d{2,3}-?)?\d{7,8}(?:-\d{1,6})?$/.test(trimSpaces(value))
}
export function validateAccount(value: string): boolean {
  return /^[a-zA-Z][a-zA-Z0-9_]{4,19}$/.test(trimSpaces(value))
}
export function validatePassword(value: string): boolean {
  return /^(?=.*[a-zA-Z])(?=.*\d).{6,20}$/.test(value)
}
export function validateStrongPassword(value: string): boolean {
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z\d\s]).{8,20}$/.test(value)
}
export function getPasswordStrength(value: string): PasswordStrength {
  if (validateStrongPassword(value)) return 'strong'
  if (validatePassword(value)) return 'medium'
  return 'weak'
}
export function validateIPv4Address(value: string): boolean {
  const parts = trimSpaces(value).split('.')
  return (
    parts.length === 4 &&
    parts.every((part) => /^(0|[1-9]\d{0,2})$/.test(part) && Number(part) <= 255)
  )
}
export function validateEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimSpaces(value))
}
export function validateURL(value: string): boolean {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}
export function validateChineseIDCard(value: string): boolean {
  const id = trimSpaces(value).toUpperCase()
  if (!/^\d{17}[\dX]$/.test(id)) return false
  const date = id.slice(6, 14)
  const birthday = new Date(`${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}T00:00:00Z`)
  if (
    Number.isNaN(birthday.getTime()) ||
    birthday.toISOString().slice(0, 10).replaceAll('-', '') !== date
  )
    return false
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
  const checks = '10X98765432'
  const sum = weights.reduce((total, weight, index) => total + Number(id[index]) * weight, 0)
  return checks[sum % 11] === id[17]
}
export function validateBankCard(value: string): boolean {
  const digits = trimSpaces(value).replaceAll(' ', '')
  if (!/^\d{12,19}$/.test(digits)) return false
  const sum = [...digits].reverse().reduce((total, digit, index) => {
    const doubled = Number(digit) * (index % 2 ? 2 : 1)
    return total + (doubled > 9 ? doubled - 9 : doubled)
  }, 0)
  return sum % 10 === 0
}

export function calculateResponsiveSpan(
  itemSpan: number | undefined,
  defaultSpan: number,
  breakpoint: ResponsiveBreakpoint
): number {
  const span = itemSpan ?? defaultSpan
  if (breakpoint === 'xs' && span < 12) return 24
  if (breakpoint === 'sm' && span < 12) return 12
  if (breakpoint === 'md' && span < 8) return 8
  return span
}
export function createResponsiveSpanCalculator(defaultSpan: number) {
  return (itemSpan: number | undefined, breakpoint: ResponsiveBreakpoint) =>
    calculateResponsiveSpan(itemSpan, defaultSpan, breakpoint)
}
