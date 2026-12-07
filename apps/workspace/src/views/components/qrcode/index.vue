<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArtQrCode, ElInput } from '@microsh/ui'
import DemoPage from '../../../components/DemoPage.vue'
const value = ref('https://microsh.dev')
const actual = computed(() => value.value.trim() || 'Microsh')
</script>
<template>
  <DemoPage
    title="二维码"
    description="输入文字或网址即可实时生成二维码；尺寸与颜色可配置。"
    import-name="ArtQrCode"
    code="<ArtQrCode :value='text' :size='180' />"
    ><div style="max-width: 440px">
      <ElInput v-model="value" placeholder="输入文字或网址" style="margin-bottom: 20px" /><ArtQrCode
        :value="actual"
        :size="200"
      /></div
  ></DemoPage>
</template>
