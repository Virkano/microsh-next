<script setup lang="ts">
import { computed } from 'vue'
import { ArtPageCard } from '@microsh/ui'
import type { ExceptionStatus } from '@microsh/core'

const props = defineProps<{ status: ExceptionStatus }>()

// 异常页文案只在主应用维护，子应用通过 HostBridge 传递状态码。
const content = computed(
  () =>
    ({
      403: {
        label: 'ACCESS DENIED',
        title: '当前角色无权访问这个页面。',
        detail: '请联系管理员在若依角色菜单中分配访问权限。'
      },
      404: {
        label: 'NOT FOUND',
        title: '这个页面不存在。',
        detail: '请检查访问地址，或从菜单重新进入。'
      },
      500: {
        label: 'SERVER ERROR',
        title: '页面暂时无法加载。',
        detail: '请稍后重试；如果问题持续出现，请联系管理员。'
      }
    })[props.status]
)
</script>

<template>
  <ArtPageCard class="not-found" role="alert">
    <span>{{ status }} / {{ content.label }}</span>
    <h1>{{ content.title }}</h1>
    <p>{{ content.detail }}</p>
    <a href="/">返回有权限的页面 ↗</a>
  </ArtPageCard>
</template>
