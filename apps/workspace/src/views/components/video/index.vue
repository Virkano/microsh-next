<script setup lang="ts">
import { ref } from 'vue'
import { ArtVideoPlayer, ElInput } from '@microsh/ui'
import DemoPage from '../../../components/DemoPage.vue'
const src = ref('https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4')
</script>
<template>
  <DemoPage
    title="视频播放器"
    description="原生媒体控件封装；可输入业务视频地址进行预览。"
    import-name="ArtVideoPlayer"
    code="<ArtVideoPlayer :src='videoUrl' :autoplay='false' />"
    ><div style="max-width: 760px">
      <ArtVideoPlayer :src="src" /><ElInput
        v-model="src"
        style="margin-top: 16px"
        placeholder="输入 MP4 地址"
      /></div
  ></DemoPage>
</template>
