export const WORK_TABS_STORAGE_KEY = 'microsh-work-tabs-v1'

export function clearWorkTabs(): void {
  try {
    localStorage.removeItem(WORK_TABS_STORAGE_KEY)
  } catch {
    // 隐私浏览模式可能禁用本地存储。
  }
}
