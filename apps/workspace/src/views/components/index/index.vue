<script setup lang="ts">
import { computed, inject, type InjectionKey } from 'vue'
import { RouterLink } from 'vue-router'
import { hostBridgeKey, type HostBridge } from '@microsh/core'
import { ArtIcon } from '@microsh/ui'
import { localMenu } from '../../../local-menu'
import DemoPage from '../../../components/DemoPage.vue'
const bridge = inject(hostBridgeKey as InjectionKey<HostBridge>)!
const items = computed(
  () => localMenu[0]?.children.filter(
    item => item.path !== '/components/index' && bridge.canVisit(`${bridge.routeBase}${item.path}`)
  ) || []
)
</script>
<template>
  <DemoPage title="组件总览" description="公共组件集中从 @microsh/ui 引入，每个组件都有独立示例页。"
    ><div class="component-index">
      <RouterLink
        v-for="item in items"
        :key="item.path"
        :to="item.path"
        class="component-index__item"
        ><ArtIcon :name="item.icon" :size="24" /><strong>{{ item.title }}</strong
        ><span>查看示例 →</span></RouterLink
      >
    </div></DemoPage
  >
</template>
