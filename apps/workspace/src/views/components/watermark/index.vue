<script setup lang="ts">
import { ref } from 'vue'
import { ArtWatermark, ElInput, ElSwitch } from '@microsh/ui'
import DemoPage from '@/components/DemoPage.vue'
const text = ref('MICROSH')
const visible = ref(true)
</script>
<template>
  <DemoPage
    title="水印"
    description="水印只覆盖包裹内容，可动态调整文字和显隐。"
    import-name="ArtWatermark"
    code="<ArtWatermark content='MICROSH' :visible='visible'><div>受保护内容</div></ArtWatermark>"
  >
    <div class="demo-row" style="margin-bottom: 16px">
      <ElInput v-model="text" style="max-width: 220px" placeholder="水印文字" />
      <ElSwitch v-model="visible" />
      <span class="demo-muted">显示水印</span>
    </div>
    <ArtWatermark :content="text" :visible="visible">
      <div class="widget-showcase__watermark">
        文档与报表预览区域
        <br />
        水印只作用在这里
      </div>
    </ArtWatermark>
  </DemoPage>
</template>
