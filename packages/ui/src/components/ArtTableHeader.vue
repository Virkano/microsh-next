<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import {
  ElCheckbox,
  ElDropdown,
  ElDropdownItem,
  ElDropdownMenu,
  ElPopover,
  ElScrollbar,
  ElTooltip
} from 'element-plus'
import { FullScreen, Operation, Refresh, Search, Setting } from '@element-plus/icons-vue'
import type { ArtTableColumn, ArtTableOptions } from './ArtTable.types'
import { defaultSystemSettings } from '@microsh/core'

/** 参考 art-pro 工具栏交互；每张表独立保存偏好，不依赖全局 Pinia store。 */
const props = withDefaults(
  defineProps<{ loading?: boolean; storageKey?: string; showSearch?: boolean }>(),
  { loading: false, storageKey: '', showSearch: true }
)
const columns = defineModel<ArtTableColumn[]>('columns', { required: true })
const options = defineModel<ArtTableOptions>('options', { required: true })
const showSearchBar = defineModel<boolean>('showSearchBar', {
  default: defaultSystemSettings.display.showListSearch
})
const emit = defineEmits<{ refresh: [] }>()
const root = ref<HTMLElement | null>(null)
const fullScreen = ref(false)
let oldOverflow = ''
let dragging = ''
const sizes = [
  { label: '紧凑', value: 'small' },
  { label: '默认', value: 'default' },
  { label: '宽松', value: 'large' }
] as const
function keyOf(column: ArtTableColumn): string {
  return column.prop || column.type || ''
}
function setOptions(change: Partial<ArtTableOptions>) {
  options.value = { ...options.value, ...change }
}
function restore() {
  if (!props.storageKey) return
  try {
    const value = JSON.parse(
      localStorage.getItem(`microsh-table:${props.storageKey}`) || 'null'
    ) as {
      columns?: { key: string; visible: boolean }[]
      options?: Partial<ArtTableOptions>
    } | null
    if (!value) return
    if (value.options) setOptions(value.options)
    if (value.columns) {
      const byKey = new Map(columns.value.map((item) => [keyOf(item), item]))
      const ordered = value.columns.flatMap((saved) => {
        const column = byKey.get(saved.key)
        return column ? [{ ...column, visible: saved.visible }] : []
      })
      const remaining = columns.value.filter(
        (item) => !value.columns?.some((saved) => saved.key === keyOf(item))
      )
      columns.value = [...ordered, ...remaining]
    }
  } catch {
    /* 忽略损坏的本地表格偏好 */
  }
}
function persist() {
  if (!props.storageKey) return
  localStorage.setItem(
    `microsh-table:${props.storageKey}`,
    JSON.stringify({
      columns: columns.value.map((item) => ({ key: keyOf(item), visible: item.visible !== false })),
      options: options.value
    })
  )
}
watch(() => props.storageKey, restore, { immediate: true })
watch([columns, options], persist, { deep: true })
function onDragStart(event: DragEvent, column: ArtTableColumn) {
  if (column.fixed || column.disabled) {
    event.preventDefault()
    return
  }
  dragging = keyOf(column)
  event.dataTransfer?.setData('text/plain', dragging)
}
function onDrop(event: DragEvent, target: ArtTableColumn) {
  event.preventDefault()
  const from = columns.value.findIndex((item) => keyOf(item) === dragging)
  const to = columns.value.findIndex((item) => keyOf(item) === keyOf(target))
  if (from < 0 || to < 0 || from === to || target.fixed) return
  const list = [...columns.value]
  const [moved] = list.splice(from, 1)
  if (moved) list.splice(to, 0, moved)
  columns.value = list
  dragging = ''
}
function toggleFullscreen() {
  const target = root.value?.closest('.art-table-card') as HTMLElement | null
  if (!target) return
  fullScreen.value = !fullScreen.value
  if (fullScreen.value) {
    oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    target.classList.add('art-table-fullscreen')
    document.addEventListener('keydown', onEscape)
  } else {
    document.body.style.overflow = oldOverflow
    target.classList.remove('art-table-fullscreen')
    document.removeEventListener('keydown', onEscape)
  }
}
function onEscape(event: KeyboardEvent) {
  if (event.key === 'Escape' && fullScreen.value) toggleFullscreen()
}
onUnmounted(() => {
  if (fullScreen.value) toggleFullscreen()
  document.removeEventListener('keydown', onEscape)
})
</script>

<template>
  <div ref="root" class="art-table-header">
    <div class="art-table-header__left"><slot name="left" /></div>
    <div class="art-table-header__tools">
      <ElTooltip v-if="showSearch" content="显示或隐藏搜索" placement="top">
        <button
          type="button"
          class="art-table-header__button"
          :class="{ 'is-active': showSearchBar }"
          aria-label="切换搜索"
          @click="showSearchBar = !showSearchBar"
        >
          <Search />
        </button>
      </ElTooltip>
      <ElTooltip content="刷新数据" placement="top">
        <button
          type="button"
          class="art-table-header__button"
          aria-label="刷新表格"
          :disabled="loading"
          @click="emit('refresh')"
        >
          <Refresh :class="{ 'is-spinning': loading }" />
        </button>
      </ElTooltip>
      <ElDropdown trigger="click" @command="(value) => setOptions({ size: value })">
        <button type="button" class="art-table-header__button" aria-label="表格密度">
          <Operation />
        </button>
        <template #dropdown>
          <ElDropdownMenu>
            <ElDropdownItem
              v-for="item in sizes"
              :key="item.value"
              :command="item.value"
              :class="{ 'is-active': options.size === item.value }"
            >
              {{ item.label }}
            </ElDropdownItem>
          </ElDropdownMenu>
        </template>
      </ElDropdown>
      <ElTooltip content="全屏表格" placement="top">
        <button
          type="button"
          class="art-table-header__button"
          aria-label="全屏表格"
          @click="toggleFullscreen"
        >
          <FullScreen />
        </button>
      </ElTooltip>
      <ElPopover placement="bottom-end" trigger="click" :width="230">
        <template #reference>
          <button type="button" class="art-table-header__button" aria-label="列设置">
            <Operation />
          </button>
        </template>
        <div class="art-table-header__popover-title">
          显示列
          <small>拖动调整顺序</small>
        </div>
        <ElScrollbar max-height="320px">
          <div
            v-for="item in columns"
            :key="keyOf(item)"
            class="art-table-header__column"
            :draggable="!item.fixed && !item.disabled"
            @dragstart="onDragStart($event, item)"
            @dragover.prevent
            @drop="onDrop($event, item)"
          >
            <span class="art-table-header__drag" aria-hidden="true">⋮⋮</span>
            <ElCheckbox
              :model-value="item.visible !== false"
              :disabled="item.disabled"
              @update:model-value="item.visible = Boolean($event)"
            >
              {{
                item.label ||
                (item.type === 'selection'
                  ? '多选'
                  : item.type === 'globalIndex'
                    ? '序号'
                    : item.prop)
              }}
            </ElCheckbox>
          </div>
        </ElScrollbar>
      </ElPopover>
      <ElPopover placement="bottom-end" trigger="click" :width="170">
        <template #reference>
          <button type="button" class="art-table-header__button" aria-label="表格外观">
            <Setting />
          </button>
        </template>
        <div class="art-table-header__popover-title">表格外观</div>
        <div class="art-table-header__settings">
          <ElCheckbox
            :model-value="options.stripe"
            @update:model-value="setOptions({ stripe: Boolean($event) })"
          >
            斑马纹
          </ElCheckbox>
          <ElCheckbox
            :model-value="options.border"
            @update:model-value="setOptions({ border: Boolean($event) })"
          >
            边框
          </ElCheckbox>
          <ElCheckbox
            :model-value="options.headerBackground"
            @update:model-value="setOptions({ headerBackground: Boolean($event) })"
          >
            表头底色
          </ElCheckbox>
        </div>
      </ElPopover>
      <slot name="right" />
    </div>
  </div>
</template>
