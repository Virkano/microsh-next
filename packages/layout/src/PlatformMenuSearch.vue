<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import type { MenuNode } from '@microsh/core'
import { ArtIcon, ElDialog, ElEmpty, ElInput, ElScrollbar } from '@microsh/ui'

interface SearchItem {
  path: string
  title: string
  icon?: string
  parent: string
}
const props = defineProps<{ menus: MenuNode[] }>()
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ navigate: [path: string] }>()
const query = ref('')
const activeIndex = ref(0)
const recentPaths = ref<string[]>([])
const input = ref<{ focus: () => void } | null>(null)
const resultRoot = ref<HTMLElement | null>(null)

/** 只索引若依已授权且真正可以打开的叶子菜单；父级名称用于结果定位。 */
function flatten(nodes: MenuNode[], parents: string[] = []): SearchItem[] {
  return nodes.flatMap((node) =>
    node.children?.length
      ? flatten(node.children, [...parents, node.title])
      : [{ path: node.path, title: node.title, icon: node.icon, parent: parents.join(' / ') }]
  )
}
const allItems = computed(() => flatten(props.menus))
const results = computed(() => {
  const term = query.value.trim().toLocaleLowerCase()
  if (term)
    return allItems.value
      .filter((item) =>
        `${item.title} ${item.parent} ${item.path}`.toLocaleLowerCase().includes(term)
      )
      .slice(0, 30)
  const recent = recentPaths.value.flatMap(
    (path) => allItems.value.find((item) => item.path === path) || []
  )
  return recent.length ? recent : allItems.value.slice(0, 8)
})
watch(query, () => {
  activeIndex.value = 0
})
watch(open, (visible) => {
  if (!visible) {
    query.value = ''
    activeIndex.value = 0
  }
})

/** 等弹窗完成打开动画和焦点陷阱初始化后，再把焦点交给搜索框。 */
function focusInput() {
  requestAnimationFrame(() => input.value?.focus())
}
defineExpose({ focusInput })

function move(step: number) {
  if (!results.value.length) return
  activeIndex.value = (activeIndex.value + step + results.value.length) % results.value.length
  void nextTick(() => {
    const buttons = resultRoot.value?.querySelectorAll('button')
    buttons?.[activeIndex.value]?.scrollIntoView({ block: 'nearest' })
  })
}
function select(item?: SearchItem) {
  if (!item) return
  recentPaths.value = [item.path, ...recentPaths.value.filter((path) => path !== item.path)].slice(
    0,
    8
  )
  open.value = false
  emit('navigate', item.path)
}
</script>

<template>
  <ElDialog
    v-model="open"
    title="搜索菜单"
    width="min(580px, calc(100vw - 32px))"
    append-to-body
    :lock-scroll="false"
    class="art-menu-search-dialog"
    @opened="focusInput"
  >
    <div
      class="art-menu-search"
      @keydown.up.prevent="move(-1)"
      @keydown.down.prevent="move(1)"
      @keydown.enter.prevent="select(results[activeIndex])"
    >
      <ElInput
        ref="input"
        v-model="query"
        size="large"
        placeholder="搜索菜单名称或路径"
        clearable
        aria-label="搜索菜单名称或路径"
      >
        <template #prefix>
          <ArtIcon name="ri:search-line" :size="18" class="art-menu-search-icon" />
        </template>
        <template #suffix>
          <kbd class="art-menu-search-key" aria-label="回车打开">
            <ArtIcon name="ri:corner-down-left-line" :size="14" />
          </kbd>
        </template>
      </ElInput>
      <p class="art-menu-search-caption">
        {{
          query.trim()
            ? `搜索结果 · ${results.length}`
            : recentPaths.length
              ? '最近访问'
              : '常用菜单'
        }}
      </p>
      <ElScrollbar max-height="360px" class="art-menu-search-results">
        <div ref="resultRoot">
          <button
            v-for="(item, index) in results"
            :key="item.path"
            type="button"
            class="art-menu-search-item"
            :class="{ 'is-active': index === activeIndex }"
            @mouseenter="activeIndex = index"
            @click="select(item)"
          >
            <ArtIcon :name="item.icon || 'ri:menu-line'" />
            <span class="art-menu-search-label">
              <strong>{{ item.title }}</strong>
              <small>{{ item.parent || item.path }}</small>
            </span>
            <ArtIcon name="ri:corner-down-left-line" class="art-menu-search-enter" />
          </button>
          <ElEmpty v-if="!results.length" description="没有找到可访问的菜单" :image-size="72" />
        </div>
      </ElScrollbar>
      <div class="art-menu-search-footer">
        <span>
          <kbd>↑</kbd>
          <kbd>↓</kbd>
          切换
        </span>
        <span>
          <kbd>↵</kbd>
          打开
        </span>
        <span>
          <kbd>Esc</kbd>
          关闭
        </span>
      </div>
    </div>
  </ElDialog>
</template>
