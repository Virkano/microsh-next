<script setup lang="ts">
import { ref } from 'vue'

/** 列表顺序由调用方 v-model 保存；组件只负责交互，不持久化业务数据。 */
const props = withDefaults(defineProps<{ idKey?: string; disabled?: boolean }>(), {
  idKey: 'id',
  disabled: false
})
const model = defineModel<Record<string, unknown>[]>({ required: true })
const emit = defineEmits<{ reorder: [items: Record<string, unknown>[]] }>()
const dragging = ref<number | null>(null)
function move(from: number, to: number) {
  if (props.disabled || from === to || from < 0 || to < 0 || to >= model.value.length) return
  const next = [...model.value]
  const [item] = next.splice(from, 1)
  if (!item) return
  next.splice(to, 0, item)
  model.value = next
  emit('reorder', next)
}
function drop(index: number) {
  if (dragging.value !== null) move(dragging.value, index)
  dragging.value = null
}
</script>
<template>
  <div class="art-sortable-list" role="list">
    <div
      v-for="(item, index) in model"
      :key="String(item[idKey] ?? index)"
      class="art-sortable-list__item"
      :class="{ 'is-dragging': dragging === index }"
      :draggable="!disabled"
      role="listitem"
      @dragstart="dragging = index"
      @dragover.prevent
      @drop.prevent="drop(index)"
      @dragend="dragging = null"
    >
      <span class="art-sortable-list__grip" aria-hidden="true">⋮⋮</span>
      <div class="art-sortable-list__content">
        <slot :item="item" :index="index">{{ item.name ?? item[idKey] }}</slot>
      </div>
      <div class="art-sortable-list__actions">
        <button
          type="button"
          :disabled="disabled || index === 0"
          :aria-label="`上移第 ${index + 1} 项`"
          @click="move(index, index - 1)"
        >
          ↑
        </button>
        <button
          type="button"
          :disabled="disabled || index === model.length - 1"
          :aria-label="`下移第 ${index + 1} 项`"
          @click="move(index, index + 1)"
        >
          ↓
        </button>
      </div>
    </div>
  </div>
</template>
