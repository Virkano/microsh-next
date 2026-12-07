<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

const props = withDefaults(
  defineProps<{ colors?: string[]; pieces?: number; duration?: number }>(),
  {
    colors: () => ['#5d87ff', '#35bda8', '#ffbe5c', '#e8769b', '#8f7cff'],
    pieces: 90,
    duration: 2500
  }
)
const canvas = ref<HTMLCanvasElement | null>(null)
let frame = 0
let timeout = 0
function burst() {
  cancelAnimationFrame(frame)
  clearTimeout(timeout)
  const element = canvas.value
  if (!element) return
  const ctx = element.getContext('2d')
  if (!ctx) return
  const ratio = window.devicePixelRatio || 1
  element.width = window.innerWidth * ratio
  element.height = window.innerHeight * ratio
  ctx.scale(ratio, ratio)
  const confetti = Array.from({ length: props.pieces }, () => ({
    x: window.innerWidth / 2,
    y: window.innerHeight * 0.32,
    vx: (Math.random() - 0.5) * 19,
    vy: -Math.random() * 11 - 2,
    size: Math.random() * 7 + 4,
    angle: Math.random() * 6,
    color: props.colors[Math.floor(Math.random() * props.colors.length)] || '#5d87ff'
  }))
  const started = performance.now()
  const draw = (now: number) => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
    for (const item of confetti) {
      item.x += item.vx
      item.y += item.vy
      item.vy += 0.22
      item.vx *= 0.995
      item.angle += 0.09
      ctx.save()
      ctx.translate(item.x, item.y)
      ctx.rotate(item.angle)
      ctx.fillStyle = item.color
      ctx.fillRect(-item.size / 2, -item.size / 2, item.size, item.size * 0.65)
      ctx.restore()
    }
    if (now - started < props.duration) frame = requestAnimationFrame(draw)
    else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
  }
  frame = requestAnimationFrame(draw)
  timeout = window.setTimeout(() => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
  }, props.duration + 30)
}
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  clearTimeout(timeout)
})
defineExpose({ burst })
</script>
<template>
  <Teleport to="body"><canvas ref="canvas" class="art-celebration" aria-hidden="true" /></Teleport>
</template>
