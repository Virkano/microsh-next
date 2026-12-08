<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    target: number
    duration?: number
    decimals?: number
    prefix?: string
    suffix?: string
    separator?: string
    autoStart?: boolean
  }>(),
  { duration: 1200, decimals: 0, prefix: '', suffix: '', separator: ',', autoStart: true }
)
const emit = defineEmits<{ finished: [value: number] }>()
const value = ref(props.autoStart ? 0 : props.target)
let frame = 0

const formatted = computed(
  () =>
    `${props.prefix}${new Intl.NumberFormat('zh-CN', {
      minimumFractionDigits: props.decimals,
      maximumFractionDigits: props.decimals,
      useGrouping: Boolean(props.separator)
    })
      .format(value.value)
      .replaceAll(',', props.separator || '')}${props.suffix}`
)

function start(target = props.target) {
  cancelAnimationFrame(frame)
  if (!Number.isFinite(target)) return
  const from = value.value
  const duration = Math.max(0, props.duration)
  if (duration === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    value.value = target
    emit('finished', target)
    return
  }
  const started = performance.now()
  const tick = (now: number) => {
    const progress = Math.min(1, (now - started) / duration)
    const eased = 1 - (1 - progress) ** 3
    value.value = from + (target - from) * eased
    if (progress < 1) frame = requestAnimationFrame(tick)
    else emit('finished', target)
  }
  frame = requestAnimationFrame(tick)
}
function reset() {
  cancelAnimationFrame(frame)
  value.value = 0
}
watch(
  () => props.target,
  (target) => {
    if (props.autoStart) start(target)
    else value.value = target
  }
)
onMounted(() => {
  if (props.autoStart) start()
})
onBeforeUnmount(() => cancelAnimationFrame(frame))
defineExpose({ start, reset })
</script>

<template>
  <span class="art-count-to">{{ formatted }}</span>
</template>
