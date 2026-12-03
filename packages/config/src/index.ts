/** The one source of default system settings for shell, layout and shared UI. */
export const SYSTEM_SETTINGS_KEY = 'microsh-system-settings-v1'

export const defaultSystemSettings = {
  menu: {
    width: 228,
    collapsed: false,
    uniqueOpened: true,
    showItemIcons: false
  },
  theme: {
    mode: 'light' as 'light' | 'dark' | 'system',
    color: '#5d87ff',
    colors: ['#5d87ff', '#409eff', '#00a88f', '#8957e5', '#e67e48', '#e65b7a']
  },
  display: {
    showTabs: true,
    showBreadcrumb: true,
    showMenuSearch: true,
    showListSearch: true,
    showRefresh: true,
    showQuickAccess: true,
    showFullscreen: true,
    showNotifications: true
  },
  features: {
    persistTabs: true,
    showProgress: false,
    colorWeak: false,
    watermark: false
  },
  style: {
    boxMode: 'border-mode' as 'border-mode' | 'shadow-mode',
    contentWidth: 'fluid' as 'fluid' | 'contained',
    radius: 8
  },
  table: {
    pageSize: 10,
    pageSizes: [10, 20, 30, 50, 100],
    size: 'default' as 'small' | 'default' | 'large',
    stripe: false,
    border: false,
    headerBackground: false,
    paginationAlign: 'right' as 'left' | 'center' | 'right',
    emptyText: '暂无数据'
  },
  search: {
    span: 6,
    labelWidth: '76px',
    showExpand: true,
    defaultExpanded: false
  }
} as const

export interface SystemSettings {
  menu: { width: number; collapsed: boolean; uniqueOpened: boolean; showItemIcons: boolean }
  theme: { mode: 'light' | 'dark' | 'system'; color: string; colors: readonly string[] }
  display: { showTabs: boolean; showBreadcrumb: boolean; showMenuSearch: boolean; showListSearch: boolean; showRefresh: boolean; showQuickAccess: boolean; showFullscreen: boolean; showNotifications: boolean }
  features: { persistTabs: boolean; showProgress: boolean; colorWeak: boolean; watermark: boolean }
  style: { boxMode: 'border-mode' | 'shadow-mode'; contentWidth: 'fluid' | 'contained'; radius: number }
  table: { pageSize: number; pageSizes: readonly number[]; size: 'small' | 'default' | 'large'; stripe: boolean; border: boolean; headerBackground: boolean; paginationAlign: 'left' | 'center' | 'right'; emptyText: string }
  search: { span: number; labelWidth: string; showExpand: boolean; defaultExpanded: boolean }
}

export function getSystemSettingsDefaults(): SystemSettings {
  return {
    menu: { ...defaultSystemSettings.menu },
    theme: { ...defaultSystemSettings.theme, colors: [...defaultSystemSettings.theme.colors] },
    display: { ...defaultSystemSettings.display },
    features: { ...defaultSystemSettings.features },
    style: { ...defaultSystemSettings.style },
    table: { ...defaultSystemSettings.table, pageSizes: [...defaultSystemSettings.table.pageSizes] },
    search: { ...defaultSystemSettings.search }
  }
}

/** Ignores unknown and invalid persisted values, including data from older schemas. */
export function mergeSystemSettings(saved: unknown): SystemSettings {
  const result = getSystemSettingsDefaults()
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return result
  const source = saved as Record<string, unknown>
  for (const section of Object.keys(result) as (keyof SystemSettings)[]) {
    const input = source[section]
    if (!input || typeof input !== 'object' || Array.isArray(input)) continue
    const defaults = result[section] as unknown as Record<string, unknown>
    for (const [key, value] of Object.entries(input)) {
      if (!(key in defaults)) continue
      const expected = defaults[key]
      if (Array.isArray(expected)) continue
      if (typeof value === typeof expected && (typeof value !== 'number' || Number.isFinite(value))) defaults[key] = value
    }
  }
  if (result.menu.width < 180 || result.menu.width > 320) result.menu.width = defaultSystemSettings.menu.width
  if (!['light', 'dark', 'system'].includes(result.theme.mode)) result.theme.mode = defaultSystemSettings.theme.mode
  if (!/^#[0-9a-f]{6}$/i.test(result.theme.color)) result.theme.color = defaultSystemSettings.theme.color
  if (!['border-mode', 'shadow-mode'].includes(result.style.boxMode)) result.style.boxMode = defaultSystemSettings.style.boxMode
  if (!['fluid', 'contained'].includes(result.style.contentWidth)) result.style.contentWidth = defaultSystemSettings.style.contentWidth
  if (result.style.radius < 0 || result.style.radius > 20) result.style.radius = defaultSystemSettings.style.radius
  if (result.table.pageSize < 1 || result.table.pageSize > 500) result.table.pageSize = defaultSystemSettings.table.pageSize
  if (!['small', 'default', 'large'].includes(result.table.size)) result.table.size = defaultSystemSettings.table.size
  if (!['left', 'center', 'right'].includes(result.table.paginationAlign)) result.table.paginationAlign = defaultSystemSettings.table.paginationAlign
  if (result.search.span < 1 || result.search.span > 24) result.search.span = defaultSystemSettings.search.span
  return result
}

export function readSystemSettings(storage: Pick<Storage, 'getItem'>): SystemSettings {
  try {
    const current = storage.getItem(SYSTEM_SETTINGS_KEY)
    if (current) return mergeSystemSettings(JSON.parse(current))
    const old = storage.getItem('microsh-layout-settings')
    if (old) {
      const legacy = JSON.parse(old) as Record<string, unknown>
      return mergeSystemSettings({
        menu: { width: legacy.menuWidth },
        theme: { mode: legacy.themeMode, color: legacy.accent },
        display: { showTabs: legacy.showTabs },
        style: { boxMode: legacy.boxMode, contentWidth: legacy.contentWidth }
      })
    }
    if (storage.getItem('microsh-theme') === 'dark') return mergeSystemSettings({ theme: { mode: 'dark' } })
  } catch { /* invalid storage falls back to defaults */ }
  return getSystemSettingsDefaults()
}

export function writeSystemSettings(storage: Pick<Storage, 'setItem'>, value: SystemSettings): void {
  storage.setItem(SYSTEM_SETTINGS_KEY, JSON.stringify(value))
}
