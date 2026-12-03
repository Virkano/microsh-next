<script setup lang="ts">
import { inject, type InjectionKey } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import { hostBridgeKey, type HostBridge } from '@microsh/contracts'
import { ArtConfigProvider, ElTag } from '@microsh/ui'

const bridge = inject(hostBridgeKey as InjectionKey<HostBridge>)
if (!bridge) throw new Error('HostBridge 未提供')
const session = bridge.getSession()
const canSeeDetail = bridge.canVisit(`${bridge.routeBase}/detail/42`)
</script>

<template>
  <ArtConfigProvider>
  <div class="workspace-app microsh-page">
    <header class="microsh-page-heading">
      <div><span class="microsh-eyebrow">MICROSH / WORKSPACE</span><h1>工作台</h1><p>当前角色的菜单、路由与操作权限</p></div>
      <ElTag type="primary" effect="plain">{{ session?.roles.join(' / ') || 'local' }}</ElTag>
    </header>
    <nav class="workspace-tabs" aria-label="工作台导航">
      <RouterLink to="/overview">概览</RouterLink>
      <RouterLink v-if="canSeeDetail" to="/detail/42">详情示例</RouterLink>
    </nav>
    <RouterView />
  </div>
  </ArtConfigProvider>
</template>
