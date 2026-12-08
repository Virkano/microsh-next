<script setup lang="ts">
import { ref } from 'vue'
import { ArtContextMenu, ElMessage, type ContextMenuItem } from '@microsh/ui'
import DemoPage from '@/components/DemoPage.vue'
const menu = ref<InstanceType<typeof ArtContextMenu> | null>(null)
const items: ContextMenuItem[] = [
  { key: 'refresh', label: '刷新', icon: 'ri:refresh-line' },
  { key: 'copy', label: '复制链接', icon: 'ri:link' },
  {
    key: 'share',
    label: '分享',
    icon: 'ri:share-line',
    children: [{ key: 'mail', label: '邮件', icon: 'ri:mail-line' }]
  }
]
</script>
<template>
  <DemoPage
    title="右键菜单"
    description="在预览区右键，菜单项与点击事件由调用方传入。"
    import-name="ArtContextMenu"
    code="<ArtContextMenu ref='menu' :items='items' @select='handleSelect' />"
  >
    <div class="widget-showcase__context" @contextmenu.prevent="menu?.show($event)">
      在这里点击鼠标右键
    </div>
    <ArtContextMenu
      ref="menu"
      :items="items"
      @select="ElMessage.success(`已选择：${$event.label}`)"
    />
  </DemoPage>
</template>
