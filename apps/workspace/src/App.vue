<script setup lang="ts">
import { inject, type InjectionKey } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import { hostBridgeKey, type HostBridge } from '@microsh/contracts'

const bridge = inject(hostBridgeKey as InjectionKey<HostBridge>)
if (!bridge) throw new Error('HostBridge 未提供')
const session = bridge.getSession()
</script>

<template>
  <div class="workspace-app">
    <div class="workspace-heading">
      <div>
        <p class="workspace-eyebrow">CONNECTED APPLICATION / 001</p>
        <h1>工作台<span class="workspace-accent">.</span></h1>
        <p class="workspace-subtitle">一个独立构建的 Vue 3 应用，{{ session ? '正在主应用中运行。' : '当前正在独立运行。' }}</p>
      </div>
      <div class="workspace-identity">
        <span class="workspace-identity-label">CURRENT SESSION</span>
        <strong>{{ session?.displayName || '独立运行' }}</strong>
        <small>{{ session?.userId || 'standalone mode' }}</small>
      </div>
    </div>

    <nav class="workspace-tabs" aria-label="工作台导航">
      <RouterLink to="/">概览</RouterLink>
      <RouterLink to="/detail/42">深层链接示例</RouterLink>
    </nav>

    <RouterView />
  </div>
</template>
