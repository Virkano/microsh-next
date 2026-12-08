<script setup lang="ts">
import { ArtTextScroll } from '@microsh/ui'
import DemoPage from '@/components/DemoPage.vue'
</script>
<template>
  <DemoPage
    title="文字滚动"
    description="长公告自动滚动；支持方向、速度、悬停暂停与关闭。"
    import-name="ArtTextScroll"
    code="<ArtTextScroll text='系统公告' :speed='80' closable />"
  >
    <div class="demo-grid">
      <div class="demo-panel">
        <h3>向左滚动</h3>
        <ArtTextScroll
          text="公共组件可由主应用和子应用直接引用，样式由统一主题控制。"
          :speed="80"
          closable
        />
      </div>
      <div class="demo-panel">
        <h3>向右滚动</h3>
        <ArtTextScroll text="组件参数可以按页面场景单独调整。" direction="right" :speed="50" />
      </div>
    </div>
  </DemoPage>
</template>
