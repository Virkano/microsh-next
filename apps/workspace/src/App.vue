<script setup lang="ts">
import { computed, inject, reactive, ref, type InjectionKey } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { hostBridgeKey, type HostBridge } from '@microsh/core'
import { ArtBackToTop, ArtConfigProvider, ArtIcon, ElDrawer } from '@microsh/ui'
import { localMenu } from './local-menu'
import { workspacePages } from './page-routes'

const bridge = inject(hostBridgeKey as InjectionKey<HostBridge>)
if (!bridge) throw new Error('HostBridge 未提供')
const route = useRoute()
const routeListOpen = ref(false)
/** 开发环境默认显示路由清单，生产环境默认关闭；环境变量可以显式覆盖。 */
const routeListSetting = import.meta.env.VITE_SHOW_LOCAL_ROUTES
const showLocalRouteList =
  routeListSetting === undefined ? import.meta.env.DEV : routeListSetting === 'true'
const menuItems = localMenu.flatMap((group) => group.children)
const routeOrder = ['/overview', '/detail/:id', ...menuItems.map((item) => item.path)]
const routeTitles = new Map(menuItems.map((item) => [item.path, item.title]))
const routeInventory = computed(() =>
  workspacePages
    .map((page) => {
      const dynamic = page.path.includes(':')
      const checkPath = page.path.replace(/:[^/]+/g, '1')
      return {
        path: page.path,
        title:
          page.path === '/overview'
            ? '概览'
            : page.path === '/detail/:id'
              ? '概览详情'
              : routeTitles.get(page.path) || page.path,
        dynamic,
        allowed: bridge.canVisit(`${bridge.routeBase}${checkPath}`)
      }
    })
    .sort((a, b) => {
      const first = routeOrder.indexOf(a.path)
      const second = routeOrder.indexOf(b.path)
      return (first < 0 ? Infinity : first) - (second < 0 ? Infinity : second)
    })
)
const expanded = reactive<Record<string, boolean>>({
  components: true,
  examples: true
})
const groups = computed(() =>
  localMenu
    .map((group) => ({
      ...group,
      children: group.children.filter((item) => bridge.canVisit(`${bridge.routeBase}${item.path}`))
    }))
    .filter((group) => group.children.length)
)
const overviewVisible = computed(() => bridge.canVisit(`${bridge.routeBase}/overview`))
function toggle(key: string) {
  expanded[key] = !expanded[key]
}
</script>

<template>
  <ArtConfigProvider>
    <div class="workspace-app">
      <aside class="workspace-sidebar" aria-label="子应用导航">
        <div class="workspace-sidebar__brand">
          <span class="workspace-sidebar__mark">M</span>
          <div>
            <strong>Microsh</strong>
            <small>组件与功能示例</small>
          </div>
        </div>
        <nav class="workspace-sidebar__nav">
          <RouterLink
            v-if="overviewVisible"
            to="/overview"
            class="workspace-sidebar__item workspace-sidebar__home"
          >
            <ArtIcon name="ri:dashboard-line" />
            <span>概览</span>
          </RouterLink>
          <div v-for="group in groups" :key="group.key" class="workspace-sidebar__group">
            <button
              type="button"
              class="workspace-sidebar__group-button"
              :aria-expanded="expanded[group.key]"
              @click="toggle(group.key)"
            >
              <ArtIcon :name="group.icon" />
              <span>{{ group.title }}</span>
              <ArtIcon
                :name="expanded[group.key] ? 'ri:arrow-up-s-line' : 'ri:arrow-down-s-line'"
                class="workspace-sidebar__chevron"
              />
            </button>
            <div v-show="expanded[group.key]" class="workspace-sidebar__children">
              <RouterLink
                v-for="item in group.children"
                :key="item.path"
                :to="item.path"
                class="workspace-sidebar__item"
                :class="{ 'is-active': route.path === item.path }"
              >
                <ArtIcon :name="item.icon" />
                <span>{{ item.title }}</span>
                <em v-if="item.badge">{{ item.badge }}</em>
              </RouterLink>
            </div>
          </div>
        </nav>
        <button
          v-if="showLocalRouteList"
          type="button"
          class="workspace-sidebar__route-entry"
          @click="routeListOpen = true"
        >
          <ArtIcon name="ri:route-line" />
          <span>本地路由</span>
          <small>{{ routeInventory.length }}</small>
        </button>
      </aside>
      <main class="workspace-main"><RouterView /></main>
      <ElDrawer
        v-if="showLocalRouteList"
        v-model="routeListOpen"
        title="子应用本地路由"
        size="420px"
        append-to-body
      >
        <p class="workspace-route-list__hint">
          由 views 目录自动生成。未授权路由仅展示路径，点击不会绕过角色权限。
        </p>
        <div class="workspace-route-list">
          <div v-for="page in routeInventory" :key="page.path" class="workspace-route-list__row">
            <RouterLink
              v-if="page.allowed && !page.dynamic"
              :to="page.path"
              class="workspace-route-list__link"
              @click="routeListOpen = false"
            >
              <strong>{{ page.title }}</strong>
              <code>{{ page.path }}</code>
            </RouterLink>
            <div v-else class="workspace-route-list__static">
              <strong>{{ page.title }}</strong>
              <code>{{ page.path }}</code>
            </div>
            <span
              class="workspace-route-list__status"
              :class="page.allowed ? 'is-allowed' : 'is-denied'"
            >
              {{ !page.allowed ? '未授权' : page.dynamic ? '动态路由' : '已授权' }}
            </span>
          </div>
        </div>
      </ElDrawer>
      <ArtBackToTop />
    </div>
  </ArtConfigProvider>
</template>
