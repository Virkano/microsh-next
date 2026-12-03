<script setup lang="ts">
import { ArtPageCard } from '@microsh/ui'
</script>

<template>
  <ArtPageCard class="not-found">
    <span>404 / NOT FOUND</span>
    <h1>这个地址还没有应用。</h1>
    <RouterLink to="/">返回工作台 ↗</RouterLink>
  </ArtPageCard>
</template>
