<script setup lang="ts">
import { ref } from 'vue'
import { ArtImageCrop, ElMessage } from '@microsh/ui'
import DemoPage from '../../../components/DemoPage.vue'
import cropDemo from '../../../assets/crop-demo.svg'
const image = ref(cropDemo)
function save(blob: Blob) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'cropped.png'
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
</script>
<template>
  <DemoPage
    title="图像裁剪"
    description="在浏览器中选择、拖动、缩放和预览图片，导出 PNG；不自动上传。"
    import-name="ArtImageCrop"
    code="<ArtImageCrop :aspect-ratio='16 / 9' :output-width='960' @crop='save' />"
    ><ArtImageCrop :src="image" @crop="save" @error="ElMessage.error($event.message)"
  /></DemoPage>
</template>
