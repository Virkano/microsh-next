<script setup lang="ts">
import { computed, inject, type InjectionKey } from 'vue'
import { useRoute } from 'vue-router'
import { hostBridgeKey, type HostBridge } from '@microsh/contracts'

const route = useRoute()
const id = computed(() => String(route.params.id || ''))
const session = inject(hostBridgeKey as InjectionKey<HostBridge>)?.getSession()
</script>

<template>
  <div class="workspace-content">
    <div class="workspace-detail-card">
      <span class="workspace-overline">DEEP LINK / VERIFIED</span>
      <h2>详情页面 <em>#{{ id }}</em></h2>
      <p v-if="session">直接打开 <code>/workspace/detail/{{ id }}</code> 时，主应用先完成登录，再挂载子应用并保留当前地址。</p>
      <p v-else>此页面可从子应用的独立入口直接打开，验证单独部署和深层路由。</p>
      <RouterLink to="/" class="workspace-back-link">← 返回概览</RouterLink>
    </div>
  </div>
</template>
