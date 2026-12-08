<script setup lang="ts">
import { computed } from 'vue'
import ArtCountTo from './ArtCountTo.vue'
import ArtIcon from '../components/ArtIcon.vue'

const props = withDefaults(
  defineProps<{ title: string; percentage: number; icon?: string; color?: string }>(),
  { color: 'var(--theme-color)' }
)
const progress = computed(() => Math.max(0, Math.min(100, props.percentage)))
</script>

<template>
  <section class="art-widget-card art-progress-card">
    <div class="art-progress-card__top">
      <span v-if="icon" class="art-progress-card__icon"><ArtIcon :name="icon" /></span>
      <div>
        <strong><ArtCountTo :target="progress" suffix="%" /></strong>
        <p>{{ title }}</p>
      </div>
    </div>
    <div
      class="art-progress-card__bar"
      role="progressbar"
      :aria-label="title"
      :aria-valuenow="progress"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <span :style="{ width: `${progress}%`, background: color }" />
    </div>
  </section>
</template>
