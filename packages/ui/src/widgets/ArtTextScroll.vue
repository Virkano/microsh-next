<script setup lang="ts">
import { computed, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    text?: string
    direction?: 'left' | 'right'
    speed?: number
    pauseOnHover?: boolean
    closable?: boolean
  }>(),
  { text: '', direction: 'left', speed: 80, pauseOnHover: true, closable: false }
)
const emit = defineEmits<{ close: [] }>()
const visible = ref(true)
const duration = computed(() => `${Math.max(8, 800 / Math.max(1, props.speed))}s`)
function close() {
  visible.value = false
  emit('close')
}
</script>

<template>
  <div v-if="visible" class="art-text-scroll" :class="{ 'is-paused-on-hover': pauseOnHover }">
    <span class="art-text-scroll__icon" aria-hidden="true">✦</span>
    <div class="art-text-scroll__viewport">
      <div
        class="art-text-scroll__track"
        :class="direction === 'right' ? 'is-reversed' : ''"
        :style="{ animationDuration: duration }"
      >
        <span>
          <slot>{{ text }}</slot>
        </span>
        <span aria-hidden="true">
          <slot>{{ text }}</slot>
        </span>
      </div>
    </div>
    <button
      v-if="closable"
      type="button"
      class="art-text-scroll__close"
      aria-label="关闭公告"
      @click="close"
    >
      ×
    </button>
  </div>
</template>
