<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import type { MenuNode } from '@microsh/contracts'
import { defaultSystemSettings, getSystemSettingsDefaults, readSystemSettings, writeSystemSettings } from '@microsh/config'
import {
  ArtIcon, ArtIconButton, ElBreadcrumb, ElBreadcrumbItem, ElDrawer, ElDropdown,
  ElDropdownItem, ElDropdownMenu, ElInput, ElMenu, ElScrollbar, ElSwitch
} from '@microsh/ui'
import PlatformMenuItem from './PlatformMenuItem.vue'
import WorkTabs from './WorkTabs.vue'

const props = withDefaults(defineProps<{
  menus: MenuNode[]
  currentPath: string
  routePath?: string
  pageTitle: string
  userName?: string
  notificationCount?: number
}>(), { userName: '', notificationCount: 0 })
const emit = defineEmits<{ navigate: [path: string]; logout: [] }>()

const settings = reactive(readSystemSettings(window.localStorage))
const mobileOpen = ref(false)
const settingsOpen = ref(false)
const search = ref('')
const searchFocused = ref(false)
const searchInput = ref<{ focus: () => void } | null>(null)
const isMacShortcut = /Mac|iPhone|iPad/.test(navigator.platform)
const isFullscreen = ref(Boolean(document.fullscreenElement))
const systemDark = ref(window.matchMedia('(prefers-color-scheme: dark)').matches)
const media = window.matchMedia('(prefers-color-scheme: dark)')
const dark = computed(() => settings.theme.mode === 'dark' || (settings.theme.mode === 'system' && systemDark.value))
const activeRoute = computed(() => props.routePath || props.currentPath)

function filterNodes(nodes: MenuNode[], term: string): MenuNode[] {
  if (!term) return nodes
  return nodes.flatMap(node => {
    const children = filterNodes(node.children || [], term)
    return node.title.toLowerCase().includes(term) || children.length
      ? [{ ...node, children: children.length ? children : node.children }]
      : []
  })
}
function findNode(nodes: MenuNode[], path: string): MenuNode | undefined {
  for (const node of nodes) {
    if (node.path === path) return node
    const child = findNode(node.children || [], path)
    if (child) return child
  }
}
const filteredMenus = computed(() => filterNodes(props.menus, search.value.trim().toLowerCase()))
const activeGroup = computed(() => props.menus.find(group => !!findNode(group.children || [], props.currentPath))?.path)
const groupTitle = computed(() => props.menus.find(group => group.path === activeGroup.value)?.title || props.pageTitle)
function firstLocalPath(nodes: MenuNode[]): string | undefined {
  for (const node of nodes) {
    const child = firstLocalPath(node.children || [])
    if (child) return child
    if (!node.children?.length && node.path.startsWith('/') && !node.path.startsWith('//')) return node.path
  }
}
const homePath = computed(() => {
  return firstLocalPath(props.menus) || '/forbidden'
})
function menuLeaves(nodes: MenuNode[]): MenuNode[] {
  return nodes.flatMap(node => node.children?.length ? menuLeaves(node.children) : [node])
}
const shortcutMenus = computed(() => menuLeaves(props.menus).slice(0, 5))

function navigate(path: string) {
  mobileOpen.value = false
  if (/^https?:\/\//i.test(path)) {
    window.open(path, '_blank', 'noopener,noreferrer')
    return
  }
  emit('navigate', path)
}
function toggleSidebar() {
  if (window.innerWidth <= 800) mobileOpen.value = !mobileOpen.value
  else settings.menu.collapsed = !settings.menu.collapsed
}
function applyStyles() {
  document.documentElement.classList.toggle('dark', dark.value)
  document.documentElement.classList.toggle('color-weak', settings.features.colorWeak)
  const root = document.documentElement.style
  const color = settings.theme.color
  const surface = dark.value ? '#161d2d' : '#ffffff'
  root.setProperty('--theme-color', color)
  root.setProperty('--main-color', color)
  root.setProperty('--el-color-primary', color)
  root.setProperty('--custom-radius', String(settings.style.radius / 16) + 'rem')
  for (const n of [3, 5, 7, 8, 9]) {
    root.setProperty('--el-color-primary-light-' + n, 'color-mix(in srgb, ' + color + ' ' + (100 - n * 10) + '%, ' + surface + ')')
  }
  root.setProperty('--el-color-primary-dark-2', 'color-mix(in srgb, ' + color + ' 80%, black)')
}
function resetSettings() {
  const defaults = getSystemSettingsDefaults()
  Object.assign(settings.menu, defaults.menu)
  Object.assign(settings.theme, defaults.theme)
  Object.assign(settings.display, defaults.display)
  Object.assign(settings.features, defaults.features)
  Object.assign(settings.style, defaults.style)
  Object.assign(settings.table, defaults.table)
  Object.assign(settings.search, defaults.search)
}
function toggleTheme() { settings.theme.mode = dark.value ? 'light' : 'dark' }
function refreshPage() { window.location.reload() }
async function toggleFullscreen() {
  if (document.fullscreenElement) await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
}
function onMediaChange(event: MediaQueryListEvent) { systemDark.value = event.matches }
function onFullscreenChange() { isFullscreen.value = Boolean(document.fullscreenElement) }
function onKeydown(event: KeyboardEvent) {
  if (settings.display.showMenuSearch && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    searchInput.value?.focus()
  }
  if (event.key === 'Escape') mobileOpen.value = false
}

applyStyles()
watch(settings, () => {
  applyStyles()
  try { writeSystemSettings(localStorage, settings) } catch { /* storage unavailable */ }
}, { deep: true })
watch(dark, applyStyles)
onMounted(() => {
  applyStyles()
  media.addEventListener('change', onMediaChange)
  document.addEventListener('fullscreenchange', onFullscreenChange)
  window.addEventListener('keydown', onKeydown)
})
onUnmounted(() => {
  media.removeEventListener('change', onMediaChange)
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div
    class="app-layout art-shell"
    :class="{ 'is-dark': dark, 'is-contained': settings.style.contentWidth === 'contained', 'is-collapsed': settings.menu.collapsed }"
    :data-box-mode="settings.style.boxMode"
    :style="{ '--art-sidebar-width': settings.menu.width + 'px' }"
  >
    <aside id="app-sidebar" :class="{ 'is-mobile-open': mobileOpen }">
      <div class="layout-sidebar" :class="{ 'is-collapsed': settings.menu.collapsed && !mobileOpen }">
        <div class="menu-left">
          <div class="header" role="button" tabindex="0" @click="navigate(homePath)" @keydown.enter="navigate(homePath)">
            <span class="art-logo">M</span>
            <span v-if="!settings.menu.collapsed || mobileOpen" class="system-name">Microsh</span>
          </div>
          <ElScrollbar class="sidebar-scroll">
            <ElMenu
              :key="(activeGroup || 'none') + ':' + menus.length + ':' + settings.menu.uniqueOpened"
              :default-openeds="activeGroup ? [activeGroup] : []"
              :default-active="currentPath"
              :unique-opened="settings.menu.uniqueOpened"
              :collapse="settings.menu.collapsed && !mobileOpen"
              :collapse-transition="false"
              @select="navigate"
            >
              <PlatformMenuItem
                v-for="group in filteredMenus"
                :key="group.path"
                :node="group"
                :show-item-icons="settings.menu.showItemIcons || settings.menu.collapsed"
              />
            </ElMenu>
          </ElScrollbar>
        </div>
      </div>
    </aside>

    <main id="app-main">
      <div id="app-header">
        <div class="art-header-bar">
          <div class="art-header-left">
            <ArtIconButton :icon="settings.menu.collapsed ? 'ri:menu-unfold-line' : 'ri:menu-fold-line'" label="切换菜单" @click="toggleSidebar" />
            <ArtIconButton v-if="settings.display.showRefresh" icon="ri:refresh-line" label="刷新页面" @click="refreshPage" />
            <ElDropdown v-if="settings.display.showQuickAccess" trigger="click" @command="command => navigate(String(command))">
              <button type="button" class="art-header-action" aria-label="快捷入口"><ArtIcon name="ri:apps-2-line" /></button>
              <template #dropdown>
                <ElDropdownMenu>
                  <ElDropdownItem v-for="item in shortcutMenus" :key="item.path" :command="item.path">
                    <ArtIcon :name="item.icon" class="art-dropdown-icon" />{{ item.title }}
                  </ElDropdownItem>
                </ElDropdownMenu>
              </template>
            </ElDropdown>
            <ElBreadcrumb v-if="settings.display.showBreadcrumb" class="art-breadcrumb" separator="/">
              <ElBreadcrumbItem>{{ groupTitle }}</ElBreadcrumbItem>
              <ElBreadcrumbItem v-if="groupTitle !== pageTitle">{{ pageTitle }}</ElBreadcrumbItem>
            </ElBreadcrumb>
          </div>
          <div class="art-header-right">
            <ElInput v-if="settings.display.showMenuSearch" ref="searchInput" v-model="search" class="art-header-search" placeholder="搜索菜单" clearable :aria-keyshortcuts="isMacShortcut ? 'Meta+K' : 'Control+K'" @focus="searchFocused = true" @blur="searchFocused = false">
              <template #prefix><ArtIcon name="ri:search-line" /></template>
              <template #suffix><kbd v-if="!search && !searchFocused" class="art-search-shortcut" aria-hidden="true"><span>{{ isMacShortcut ? '⌘' : 'Ctrl' }}</span><span>K</span></kbd></template>
            </ElInput>
            <ArtIconButton v-if="settings.display.showFullscreen" :icon="isFullscreen ? 'ri:fullscreen-exit-line' : 'ri:fullscreen-line'" label="全屏" @click="toggleFullscreen" />
            <ElDropdown v-if="settings.display.showNotifications" trigger="click">
              <button type="button" class="art-header-action" aria-label="通知"><ArtIcon name="ri:notification-3-line" /><span v-if="notificationCount > 0" class="art-notification-dot" /></button>
              <template #dropdown><ElDropdownMenu><ElDropdownItem disabled>暂无新通知</ElDropdownItem></ElDropdownMenu></template>
            </ElDropdown>
            <ArtIconButton icon="ri:settings-3-line" label="界面设置" @click="settingsOpen = true" />
            <ArtIconButton :icon="dark ? 'ri:sun-line' : 'ri:moon-line'" label="切换主题" @click="toggleTheme" />
            <ElDropdown trigger="click" @command="command => command === 'logout' && emit('logout')">
              <button class="art-user-trigger" type="button">
                <span class="art-user-avatar">{{ (userName || '用').slice(0, 1).toUpperCase() }}</span>
                <span class="art-user-name">{{ userName || '用户' }}</span>
                <ArtIcon name="ri:arrow-down-s-line" />
              </button>
              <template #dropdown><ElDropdownMenu><ElDropdownItem command="logout">退出登录</ElDropdownItem></ElDropdownMenu></template>
            </ElDropdown>
          </div>
        </div>
        <WorkTabs v-if="settings.display.showTabs" :menus="menus" :active-path="activeRoute" :page-title="pageTitle" :home-path="homePath" :persist="settings.features.persistTabs" @navigate="navigate" @refresh="refreshPage" />
      </div>
      <div id="app-content"><div class="layout-content art-layout-content"><slot /></div></div>
    </main>

    <button type="button" class="art-mobile-mask" :class="{ 'is-visible': mobileOpen }" aria-label="关闭菜单" @click="mobileOpen = false" />
    <ElDrawer v-model="settingsOpen" title="界面设置" size="360px" append-to-body>
      <div class="art-settings-group">
        <h3>主题模式</h3>
        <div class="art-settings-choice">
          <button v-for="option in ([{ value: 'light', label: '浅色' }, { value: 'dark', label: '深色' }, { value: 'system', label: '跟随系统' }] as const)" :key="option.value" type="button" :class="{ 'is-active': settings.theme.mode === option.value }" @click="settings.theme.mode = option.value">{{ option.label }}</button>
        </div>
      </div>
      <div class="art-settings-group">
        <h3>主题色</h3>
        <div class="art-settings-colors">
          <button v-for="color in defaultSystemSettings.theme.colors" :key="color" type="button" :style="{ background: color }" :class="{ 'is-active': settings.theme.color === color }" :aria-label="'主题色 ' + color" @click="settings.theme.color = color"><span v-if="settings.theme.color === color">✓</span></button>
        </div>
      </div>
      <div class="art-settings-group"><h3>卡片风格</h3><div class="art-settings-choice"><button type="button" :class="{ 'is-active': settings.style.boxMode === 'border-mode' }" @click="settings.style.boxMode = 'border-mode'">边框</button><button type="button" :class="{ 'is-active': settings.style.boxMode === 'shadow-mode' }" @click="settings.style.boxMode = 'shadow-mode'">阴影</button></div></div>
      <div class="art-settings-group"><h3>内容宽度</h3><div class="art-settings-choice"><button type="button" :class="{ 'is-active': settings.style.contentWidth === 'fluid' }" @click="settings.style.contentWidth = 'fluid'">自适应</button><button type="button" :class="{ 'is-active': settings.style.contentWidth === 'contained' }" @click="settings.style.contentWidth = 'contained'">居中</button></div></div>
      <div class="art-settings-group"><h3>菜单宽度</h3><div class="art-settings-choice"><button v-for="width in [228, 260]" :key="width" type="button" :class="{ 'is-active': settings.menu.width === width }" @click="settings.menu.width = width">{{ width }}px</button></div></div>
      <div class="art-settings-group art-settings-toggles">
        <h3>界面显示</h3>
        <label><span>工作标签</span><ElSwitch v-model="settings.display.showTabs" /></label>
        <label><span>面包屑</span><ElSwitch v-model="settings.display.showBreadcrumb" /></label>
        <label><span>菜单搜索</span><ElSwitch v-model="settings.display.showMenuSearch" /></label>
        <label><span>菜单手风琴</span><ElSwitch v-model="settings.menu.uniqueOpened" /></label>
        <label><span>子菜单图标</span><ElSwitch v-model="settings.menu.showItemIcons" /></label>
      </div>
      <button type="button" class="art-settings-reset" @click="resetSettings">恢复默认设置</button>
    </ElDrawer>
  </div>
</template>

