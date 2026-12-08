<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import ArtIcon from '../components/ArtIcon.vue'

export interface ContextMenuItem {
  key: string
  label: string
  icon?: string
  disabled?: boolean
  children?: ContextMenuItem[]
}
const props = withDefaults(defineProps<{ items: ContextMenuItem[]; width?: number }>(), {
  width: 190
})
const emit = defineEmits<{ select: [item: ContextMenuItem] }>()
const visible = ref(false)
const position = ref({ x: 0, y: 0 })
const activeSubmenu = ref<string | null>(null)

function show(event: MouseEvent) {
  event.preventDefault()
  position.value = {
    x: Math.min(event.clientX, window.innerWidth - props.width - 12),
    y: Math.min(event.clientY, window.innerHeight - 260)
  }
  visible.value = true
  activeSubmenu.value = null
}
function hide() {
  visible.value = false
  activeSubmenu.value = null
}
function select(item: ContextMenuItem) {
  if (item.disabled) return
  if (item.children?.length) {
    activeSubmenu.value = activeSubmenu.value === item.key ? null : item.key
    return
  }
  emit('select', item)
  hide()
}
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') hide()
}
onMounted(() => {
  document.addEventListener('click', hide)
  document.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', hide)
  document.removeEventListener('keydown', onKeydown)
})
defineExpose({ show, hide })
</script>

<template>
  <Teleport to="body">
    <div
      v-if="visible"
      class="art-context-menu"
      :style="{
        left: `${Math.max(8, position.x)}px`,
        top: `${Math.max(8, position.y)}px`,
        width: `${width}px`
      }"
      role="menu"
      @click.stop
    >
      <div v-for="item in items" :key="item.key" class="art-context-menu__group">
        <button
          type="button"
          class="art-context-menu__item"
          :disabled="item.disabled"
          role="menuitem"
          @click="select(item)"
          @mouseenter="activeSubmenu = item.children?.length ? item.key : null"
        >
          <ArtIcon v-if="item.icon" :name="item.icon" />
          <span>{{ item.label }}</span>
          <span v-if="item.children?.length">›</span>
        </button>
        <div
          v-if="item.children?.length && activeSubmenu === item.key"
          class="art-context-menu__submenu"
          role="menu"
        >
          <button
            v-for="child in item.children"
            :key="child.key"
            type="button"
            class="art-context-menu__item"
            :disabled="child.disabled"
            role="menuitem"
            @click="select(child)"
          >
            <ArtIcon v-if="child.icon" :name="child.icon" />
            <span>{{ child.label }}</span>
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
