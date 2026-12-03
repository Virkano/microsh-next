<script setup lang="ts">
import { ArtPageCard } from '@microsh/ui'
</script>

<template>
  <ArtPageCard class="not-found">
    <span>403 / ACCESS DENIED</span>
    <h1>当前角色无权访问这个页面。</h1>
    <p>请联系管理员在若依角色菜单中分配访问权限。</p>
    <RouterLink to="/">返回有权限的页面 ↗</RouterLink>
  </ArtPageCard>
</template>
