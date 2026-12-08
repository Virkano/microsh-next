<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { ArtPageCard, ElTag } from '@microsh/ui'

const route = useRoute()
const id = computed(() => String(route.params.id || ''))
</script>

<template>
  <ArtPageCard title="详情页面" description="这条隐藏路由由若依角色授权，主应用完成访问控制。">
    <ElTag type="primary" effect="plain">编号 #{{ id }}</ElTag>
    <p class="workspace-detail-copy">
      直接打开
      <code>/workspace/detail/{{ id }}</code>
      时，登录后仍回到这条地址。
    </p>
    <RouterLink class="workspace-detail-link" to="/overview">← 返回概览</RouterLink>
  </ArtPageCard>
</template>
