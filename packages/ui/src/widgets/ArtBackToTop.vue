<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = withDefaults(defineProps<{ target?: HTMLElement | null; threshold?: number }>(), {
  threshold: 300
})
const visible = ref(false)
let scroller: HTMLElement | Window = window
function update() {
  visible.value =
    scroller instanceof Window
      ? window.scrollY > props.threshold
      : scroller.scrollTop > props.threshold
}
function toTop() {
  scroller.scrollTo({ top: 0, behavior: 'smooth' })
}
onMounted(() => {
  scroller = props.target ?? document.querySelector<HTMLElement>('#app-main') ?? window
  scroller.addEventListener('scroll', update, { passive: true })
  update()
})
onBeforeUnmount(() => scroller.removeEventListener('scroll', update))
</script>

<template>
  <button v-if="visible" class="art-back-to-top" type="button" aria-label="返回顶部" @click="toTop">
    ↑
  </button>
</template>
