<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import type { MenuNode } from '@microsh/core'
import {
  defaultPlatformConfig,
  readSystemSettings,
  writeSystemSettings,
  type SystemSettings
} from '@microsh/core'
import {
  ArtIcon,
  ArtIconButton,
  ArtWatermark,
  ElBreadcrumb,
  ElBreadcrumbItem,
  ElDropdown,
  ElDropdownItem,
  ElDropdownMenu,
  ElMenu,
  ElScrollbar
} from '@microsh/ui'
import PlatformMenuItem from './PlatformMenuItem.vue'
import PlatformMenuSearch from './PlatformMenuSearch.vue'
import PlatformSettingsDrawer from './PlatformSettingsDrawer.vue'
import WorkTabs from './WorkTabs.vue'

const props = withDefaults(
  defineProps<{
    menus: MenuNode[]
    currentPath: string
    routePath?: string
    pageTitle: string
    userName?: string
    notificationCount?: number
    releaseNotesPath?: string
    settings?: SystemSettings
  }>(),
  { userName: '', notificationCount: 0 }
)
const emit = defineEmits<{ navigate: [path: string]; logout: [] }>()

const settings = reactive(props.settings ?? readSystemSettings(window.localStorage))
const mobileOpen = ref(false)
const settingsOpen = ref(false)
const searchOpen = ref(false)
const searchDialog = ref<InstanceType<typeof PlatformMenuSearch> | null>(null)
const smallScreen = ref(window.innerWidth <= 800)
const pageEffect = ref('')
const navProgress = ref(false)
let effectFrame = 0
let progressTimer = 0
const isMacShortcut = /Mac|iPhone|iPad/.test(navigator.platform)
const isFullscreen = ref(Boolean(document.fullscreenElement))
const systemDark = ref(window.matchMedia('(prefers-color-scheme: dark)').matches)
const media = window.matchMedia('(prefers-color-scheme: dark)')
const dark = computed(
  () => settings.theme.mode === 'dark' || (settings.theme.mode === 'system' && systemDark.value)
)
const activeRoute = computed(() => props.routePath || props.currentPath)

function findNode(nodes: MenuNode[], path: string): MenuNode | undefined {
  for (const node of nodes) {
    if (node.path === path) return node
    const child = findNode(node.children || [], path)
    if (child) return child
  }
}
const activeGroup = computed(
  () =>
    props.menus.find(
      (group) =>
        group.path === props.currentPath ||
        !!findNode(group.children || [], props.currentPath) ||
        props.currentPath.startsWith(`${group.path}/`)
    )?.path
)
const groupTitle = computed(
  () => props.menus.find((group) => group.path === activeGroup.value)?.title || props.pageTitle
)
const selectedGroup = computed(
  () =>
    props.menus.find(
      (group) => group.path === activeGroup.value || group.path === props.currentPath
    ) || props.menus[0]
)
const sideMenus = computed(() =>
  smallScreen.value || settings.menu.layout === 'vertical' || settings.menu.layout === 'horizontal'
    ? props.menus
    : selectedGroup.value?.children?.length
      ? selectedGroup.value.children
      : selectedGroup.value
        ? [selectedGroup.value]
        : []
)
/** 根据当前路由找出需要展开的各级菜单，兼容混合和双栏布局的嵌套菜单。 */
function ancestorPaths(nodes: MenuNode[], target: string, parents: string[] = []): string[] {
  for (const node of nodes) {
    if (node.path === target) return parents
    const found = ancestorPaths(node.children || [], target, [...parents, node.path])
    if (found.length) return found
  }
  return []
}
const openMenuPaths = computed(() => ancestorPaths(sideMenus.value, props.currentPath))
function firstLocalPath(nodes: MenuNode[]): string | undefined {
  for (const node of nodes) {
    const child = firstLocalPath(node.children || [])
    if (child) return child
    if (!node.children?.length && node.path.startsWith('/') && !node.path.startsWith('//'))
      return node.path
  }
}
const homePath = computed(() => {
  return firstLocalPath(props.menus) || '/forbidden'
})
function menuLeaves(nodes: MenuNode[]): MenuNode[] {
  return nodes.flatMap((node) => (node.children?.length ? menuLeaves(node.children) : [node]))
}
const shortcutMenus = computed(() =>
  menuLeaves(props.menus).slice(0, defaultPlatformConfig.navigation.quickAccessLimit)
)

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
function selectGroup(group: MenuNode) {
  const target = firstLocalPath([group]) || group.path
  navigate(target)
}
function applyStyles() {
  document.documentElement.classList.toggle('dark', dark.value)
  document.documentElement.classList.toggle('color-weak', settings.features.colorWeak)
  const root = document.documentElement.style
  root.setProperty('--main-color', settings.theme.color)
  root.setProperty('--custom-radius', String(settings.style.radius / 16) + 'rem')
}
function toggleTheme() {
  settings.theme.mode = dark.value ? 'light' : 'dark'
}
function refreshPage() {
  window.location.reload()
}
async function toggleFullscreen() {
  if (document.fullscreenElement) await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
}
function onMediaChange(event: MediaQueryListEvent) {
  systemDark.value = event.matches
}
function onFullscreenChange() {
  isFullscreen.value = Boolean(document.fullscreenElement)
}
function onResize() {
  smallScreen.value = window.innerWidth <= 800
}
function onKeydown(event: KeyboardEvent) {
  if (
    settings.display.showMenuSearch &&
    (event.metaKey || event.ctrlKey) &&
    event.key.toLowerCase() === defaultPlatformConfig.navigation.searchShortcut
  ) {
    event.preventDefault()
    openMenuSearch()
  }
  if (event.key === 'Escape') mobileOpen.value = false
}
function openMenuSearch() {
  if (searchOpen.value) searchDialog.value?.focusInput()
  else searchOpen.value = true
}

applyStyles()
watch(
  settings,
  () => {
    applyStyles()
    if (!props.settings) {
      try {
        writeSystemSettings(localStorage, settings)
      } catch {
        /* 浏览器存储不可用时只保留当前会话设置 */
      }
    }
  },
  { deep: true }
)
watch(dark, applyStyles)
watch(activeRoute, () => {
  cancelAnimationFrame(effectFrame)
  pageEffect.value = ''
  if (
    settings.style.pageTransition !== 'none' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    effectFrame = requestAnimationFrame(() => {
      pageEffect.value = `art-page-${settings.style.pageTransition}`
    })
  }
  if (settings.features.showProgress) {
    navProgress.value = true
    window.clearTimeout(progressTimer)
    progressTimer = window.setTimeout(() => {
      navProgress.value = false
    }, 420)
  }
})
onMounted(() => {
  applyStyles()
  media.addEventListener('change', onMediaChange)
  document.addEventListener('fullscreenchange', onFullscreenChange)
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('resize', onResize)
})
onUnmounted(() => {
  cancelAnimationFrame(effectFrame)
  window.clearTimeout(progressTimer)
  media.removeEventListener('change', onMediaChange)
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('resize', onResize)
})
</script>

<template>
  <div
    class="app-layout art-shell"
    :class="{
      'is-dark': dark,
      'is-contained': settings.style.contentWidth === 'contained',
      'is-collapsed': settings.menu.collapsed,
      'is-horizontal': settings.menu.layout === 'horizontal',
      'is-mixed': settings.menu.layout === 'mixed',
      'is-dual': settings.menu.layout === 'dual'
    }"
    :data-box-mode="settings.style.boxMode"
    :data-menu-theme="settings.menu.theme"
    :data-tab-style="settings.style.tabStyle"
    :style="{ '--art-sidebar-width': settings.menu.width + 'px' }"
  >
    <aside id="app-sidebar" :class="{ 'is-mobile-open': mobileOpen }">
      <div
        class="layout-sidebar"
        :class="{ 'is-collapsed': settings.menu.collapsed && !mobileOpen }"
      >
        <div v-if="settings.menu.layout === 'dual' && !smallScreen" class="art-menu-rail">
          <button
            type="button"
            class="art-menu-rail-logo"
            :aria-label="defaultPlatformConfig.brand.name"
            @click="navigate(homePath)"
          >
            M
          </button>
          <button
            v-for="group in menus"
            :key="group.path"
            type="button"
            class="art-menu-rail-item"
            :class="{ 'is-active': selectedGroup?.path === group.path }"
            :title="group.title"
            :aria-label="group.title"
            @click="selectGroup(group)"
          >
            <ArtIcon :name="group.icon" :size="20" />
          </button>
        </div>
        <div class="menu-left">
          <div
            class="header"
            role="button"
            tabindex="0"
            @click="navigate(homePath)"
            @keydown.enter="navigate(homePath)"
          >
            <span v-if="settings.menu.layout !== 'dual' || smallScreen" class="art-logo">M</span>
            <span v-if="!settings.menu.collapsed || mobileOpen" class="system-name">
              {{
                settings.menu.layout === 'dual' && !smallScreen
                  ? selectedGroup?.title
                  : defaultPlatformConfig.brand.name
              }}
            </span>
          </div>
          <ElScrollbar class="sidebar-scroll">
            <ElMenu
              :key="
                settings.menu.layout +
                ':' +
                (selectedGroup?.path || 'none') +
                ':' +
                menus.length +
                ':' +
                settings.menu.uniqueOpened
              "
              :default-openeds="openMenuPaths"
              :default-active="currentPath"
              :unique-opened="settings.menu.uniqueOpened"
              :collapse="settings.menu.collapsed && !mobileOpen"
              :collapse-transition="false"
              @select="navigate"
            >
              <PlatformMenuItem
                v-for="group in sideMenus"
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
            <ArtIconButton
              v-if="
                settings.display.showMenuButton &&
                (settings.menu.layout !== 'horizontal' || smallScreen)
              "
              :icon="settings.menu.collapsed ? 'ri:menu-unfold-line' : 'ri:menu-fold-line'"
              label="切换菜单"
              @click="toggleSidebar"
            />
            <ArtIconButton
              v-if="settings.display.showRefresh"
              icon="ri:refresh-line"
              label="刷新页面"
              @click="refreshPage"
            />
            <ElDropdown
              v-if="settings.display.showQuickAccess"
              trigger="click"
              @command="(command) => navigate(String(command))"
            >
              <button type="button" class="art-header-action" aria-label="快捷入口">
                <ArtIcon name="ri:apps-2-line" />
              </button>
              <template #dropdown>
                <ElDropdownMenu>
                  <ElDropdownItem
                    v-for="item in shortcutMenus"
                    :key="item.path"
                    :command="item.path"
                  >
                    <ArtIcon :name="item.icon" class="art-dropdown-icon" />
                    {{ item.title }}
                  </ElDropdownItem>
                </ElDropdownMenu>
              </template>
            </ElDropdown>
            <ElBreadcrumb
              v-if="settings.display.showBreadcrumb"
              class="art-breadcrumb"
              separator="/"
            >
              <ElBreadcrumbItem>{{ groupTitle }}</ElBreadcrumbItem>
              <ElBreadcrumbItem v-if="groupTitle !== pageTitle">{{ pageTitle }}</ElBreadcrumbItem>
            </ElBreadcrumb>
          </div>
          <div class="art-header-right">
            <button
              v-if="settings.display.showMenuSearch"
              type="button"
              class="art-header-search"
              :aria-keyshortcuts="isMacShortcut ? 'Meta+K' : 'Control+K'"
              @click="openMenuSearch"
            >
              <ArtIcon name="ri:search-line" />
              <span>搜索菜单</span>
              <kbd class="art-search-shortcut" aria-hidden="true">
                <span>{{ isMacShortcut ? '⌘' : 'Ctrl' }}</span>
                <span>{{ defaultPlatformConfig.navigation.searchShortcut.toUpperCase() }}</span>
              </kbd>
            </button>
            <ArtIconButton
              v-if="settings.display.showFullscreen"
              :icon="isFullscreen ? 'ri:fullscreen-exit-line' : 'ri:fullscreen-line'"
              label="全屏"
              @click="toggleFullscreen"
            />
            <ElDropdown v-if="settings.display.showNotifications" trigger="click">
              <button type="button" class="art-header-action" aria-label="通知">
                <ArtIcon name="ri:notification-3-line" />
                <span v-if="notificationCount > 0" class="art-notification-dot" />
              </button>
              <template #dropdown>
                <ElDropdownMenu>
                  <ElDropdownItem
                    v-if="notificationCount && releaseNotesPath"
                    @click="navigate(releaseNotesPath)"
                  >
                    有新版本，查看更新日志
                  </ElDropdownItem>
                  <ElDropdownItem v-else disabled>暂无新通知</ElDropdownItem>
                </ElDropdownMenu>
              </template>
            </ElDropdown>
            <ArtIconButton
              icon="ri:settings-3-line"
              label="界面设置"
              @click="settingsOpen = true"
            />
            <ArtIconButton
              :icon="dark ? 'ri:sun-line' : 'ri:moon-line'"
              label="切换主题"
              @click="toggleTheme"
            />
            <ElDropdown
              trigger="click"
              @command="
                (command) => (command === 'logout' ? emit('logout') : navigate(String(command)))
              "
            >
              <button class="art-user-trigger" type="button">
                <span class="art-user-avatar">
                  {{ (userName || '用').slice(0, 1).toUpperCase() }}
                </span>
                <span class="art-user-name">{{ userName || '用户' }}</span>
                <ArtIcon name="ri:arrow-down-s-line" />
              </button>
              <template #dropdown>
                <ElDropdownMenu>
                  <ElDropdownItem v-if="releaseNotesPath" :command="releaseNotesPath">
                    更新日志
                  </ElDropdownItem>
                  <ElDropdownItem command="logout">退出登录</ElDropdownItem>
                </ElDropdownMenu>
              </template>
            </ElDropdown>
          </div>
        </div>
        <nav
          v-if="
            !smallScreen &&
            (settings.menu.layout === 'horizontal' || settings.menu.layout === 'mixed')
          "
          class="art-top-navigation"
          aria-label="顶部菜单"
        >
          <ElMenu
            v-if="settings.menu.layout === 'horizontal'"
            mode="horizontal"
            :default-active="currentPath"
            :ellipsis="false"
            @select="navigate"
          >
            <PlatformMenuItem
              v-for="group in menus"
              :key="group.path"
              :node="group"
              :show-item-icons="true"
            />
          </ElMenu>
          <button
            v-for="group in settings.menu.layout === 'mixed' ? menus : []"
            :key="group.path"
            type="button"
            :class="{ 'is-active': selectedGroup?.path === group.path }"
            @click="selectGroup(group)"
          >
            <ArtIcon :name="group.icon" />
            {{ group.title }}
          </button>
        </nav>
        <div
          v-if="navProgress"
          class="art-navigation-progress"
          role="progressbar"
          aria-label="页面切换中"
        />
        <WorkTabs
          v-if="settings.display.showTabs"
          :menus="menus"
          :active-path="activeRoute"
          :page-title="pageTitle"
          :home-path="homePath"
          :persist="settings.features.persistTabs"
          @navigate="navigate"
          @refresh="refreshPage"
        />
      </div>
      <div id="app-content">
        <div class="layout-content art-layout-content" :class="pageEffect">
          <ArtWatermark
            :visible="settings.features.watermark"
            :content="userName || defaultPlatformConfig.brand.name"
          >
            <slot />
          </ArtWatermark>
        </div>
      </div>
    </main>

    <button
      type="button"
      class="art-mobile-mask"
      :class="{ 'is-visible': mobileOpen }"
      aria-label="关闭菜单"
      @click="mobileOpen = false"
    />
    <PlatformMenuSearch
      ref="searchDialog"
      v-model:open="searchOpen"
      :menus="menus"
      @navigate="navigate"
    />
    <PlatformSettingsDrawer v-model:open="settingsOpen" :settings="settings" />
  </div>
</template>
