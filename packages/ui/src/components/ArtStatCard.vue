<script setup lang="ts">
import type { Component } from 'vue'

defineProps<{ title: string; value: string | number; description?: string; icon?: Component }>()
</script>

<template>
  <div class="art-stat-card art-card">
    <span v-if="icon" class="art-stat-card__icon"><component :is="icon" /></span>
    <div>
      <p>{{ title }}</p>
      <strong>{{ value }}</strong>
      <small v-if="description">{{ description }}</small>
    </div>
  </div>
</template>
