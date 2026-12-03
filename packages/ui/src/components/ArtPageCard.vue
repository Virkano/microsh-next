<script setup lang="ts">
defineProps<{ title?: string; description?: string }>()
</script>

<template>
  <section class="art-page-card page-content">
    <header v-if="title || description || $slots.actions" class="art-page-card__header">
      <div>
        <h2 v-if="title">{{ title }}</h2>
        <p v-if="description">{{ description }}</p>
      </div>
      <div v-if="$slots.actions" class="art-page-card__actions"><slot name="actions" /></div>
    </header>
    <slot />
  </section>
</template>
