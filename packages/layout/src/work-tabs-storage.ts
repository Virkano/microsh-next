export const WORK_TABS_STORAGE_KEY = 'microsh-work-tabs-v1'

export function clearWorkTabs(): void {
  try {
    localStorage.removeItem(WORK_TABS_STORAGE_KEY)
  } catch {
    // Storage may be unavailable in private browsing.
  }
}
