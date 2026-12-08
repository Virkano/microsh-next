<script setup lang="ts">
import { ref } from 'vue'
import { ArtIcon, ArtIconPicker } from '@microsh/ui'
import DemoPage from '@/components/DemoPage.vue'
const icon = ref('ri:palette-line')
const examples = [
  'ri:dashboard-line',
  'ri:user-line',
  'ri:settings-3-line',
  'ri:notification-3-line',
  'ri:apps-2-add-line',
  'ri:search-line'
]
</script>
<template>
  <DemoPage
    title="图标"
    description="选择 Remix 图标并预览名称；菜单图标也使用同一套 @microsh/ui 组件。"
    import-name="ArtIcon, ArtIconPicker"
    code="<ArtIcon name='ri:palette-line' :size='24' />\n<ArtIconPicker v-model='icon' />"
  >
    <div class="demo-grid">
      <div class="demo-panel">
        <h3>选择图标</h3>
        <ArtIconPicker v-model="icon" />
        <p class="demo-row">
          <ArtIcon :name="icon" :size="42" />
          <code>{{ icon }}</code>
        </p>
      </div>
      <div class="demo-panel">
        <h3>常用图标</h3>
        <div class="demo-row">
          <button
            v-for="name in examples"
            :key="name"
            type="button"
            class="demo-icon-choice"
            :title="name"
            @click="icon = name"
          >
            <ArtIcon :name="name" :size="26" />
          </button>
        </div>
      </div>
    </div>
  </DemoPage>
</template>
