<script setup lang="ts">
import { computed, ref } from 'vue'

const props = withDefaults(
  defineProps<{ modelValue: boolean; text?: string; successText?: string }>(),
  {
    text: '拖动滑块完成验证',
    successText: '验证完成'
  }
)
const emit = defineEmits<{ 'update:modelValue': [value: boolean]; verified: [] }>()
const track = ref<HTMLElement | null>(null)
const fraction = ref(0)
let activePointer: number | null = null

const percent = computed(() => (props.modelValue ? 100 : Math.round(fraction.value * 100)))
function onPointerDown(event: PointerEvent) {
  if (props.modelValue || !track.value) return
  activePointer = event.pointerId
  track.value.setPointerCapture(event.pointerId)
  onPointerMove(event)
}
function onPointerMove(event: PointerEvent) {
  if (activePointer !== event.pointerId || !track.value) return
  const { left, width } = track.value.getBoundingClientRect()
  fraction.value = Math.max(0, Math.min(1, (event.clientX - left) / width))
}
function onPointerUp(event: PointerEvent) {
  if (activePointer !== event.pointerId) return
  activePointer = null
  if (fraction.value >= 0.92) {
    fraction.value = 1
    emit('update:modelValue', true)
    emit('verified')
  } else fraction.value = 0
}
function onKeydown(event: KeyboardEvent) {
  if (props.modelValue) return
  if (event.key === 'ArrowRight') fraction.value = Math.min(1, fraction.value + 0.1)
  if (event.key === 'ArrowLeft') fraction.value = Math.max(0, fraction.value - 0.1)
  if (event.key === 'Enter' && fraction.value >= 0.9) {
    emit('update:modelValue', true)
    emit('verified')
  }
}
function reset() {
  fraction.value = 0
  emit('update:modelValue', false)
}
defineExpose({ reset })
</script>

<template>
  <div
    ref="track"
    class="art-drag-verify"
    :class="{ 'is-verified': modelValue }"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
  >
    <span class="art-drag-verify__fill" :style="{ width: `${percent}%` }" />
    <span class="art-drag-verify__text">{{ modelValue ? successText : text }}</span>
    <span
      class="art-drag-verify__handle"
      role="slider"
      tabindex="0"
      aria-label="拖拽验证"
      :aria-valuenow="percent"
      aria-valuemin="0"
      aria-valuemax="100"
      :style="{ left: `calc(${percent}% - ${percent * 0.4}px)` }"
      @keydown="onKeydown"
    >
      {{ modelValue ? '✓' : '→' }}
    </span>
  </div>
</template>
