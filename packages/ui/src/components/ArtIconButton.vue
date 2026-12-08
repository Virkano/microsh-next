<script setup lang="ts">
import type { Component } from 'vue'
import ArtIcon from './ArtIcon.vue'

defineProps<{ icon: Component | string; label: string; active?: boolean }>()
defineEmits<{ click: [] }>()
</script>

<template>
  <button
    type="button"
    class="art-icon-button"
    :class="{ 'is-active': active }"
    :aria-label="label"
    :title="label"
    @click="$emit('click')"
  >
    <ArtIcon v-if="typeof icon === 'string'" :name="icon" />
    <component :is="icon" v-else />
  </button>
</template>
