<script setup lang="ts">
import { inject, type InjectionKey } from 'vue'
import { hostBridgeKey, type HostBridge } from '@microsh/core'
import { ElButton, ElTag } from '@microsh/ui'
import DemoPage from '../../../components/DemoPage.vue'
const bridge = inject(hostBridgeKey as InjectionKey<HostBridge>)!
const routes = ['/overview', '/detail/42', '/components/icons', '/examples/access']
const permission = 'microsh:workspace:action'
</script>
<template>
  <DemoPage
    title="前端权限"
    description="菜单可见性、路由访问和按钮权限由主应用下发的角色权限统一决定。"
    code="bridge.canVisit('/workspace/components/icons')\nbridge.hasPermission('microsh:workspace:action')"
    ><div class="demo-grid">
      <div class="demo-panel">
        <h3>路由访问</h3>
        <div v-for="path in routes" :key="path" class="demo-permission-row">
          <code>{{ path }}</code
          ><ElTag
            :type="bridge.canVisit(`${bridge.routeBase}${path}`) ? 'success' : 'danger'"
            effect="plain"
            >{{ bridge.canVisit(`${bridge.routeBase}${path}`) ? '已授权' : '未授权' }}</ElTag
          >
        </div>
      </div>
      <div class="demo-panel">
        <h3>按钮权限</h3>
        <p class="demo-muted">权限字符：{{ permission }}</p>
        <div class="demo-row">
          <ElButton type="primary" :disabled="!bridge.hasPermission(permission)"
            >需要授权的操作</ElButton
          ><ElButton>普通操作</ElButton>
        </div>
        <p class="demo-muted">没有权限时应隐藏或禁用操作，服务端仍要检查同一权限。</p>
      </div>
    </div></DemoPage
  >
</template>
