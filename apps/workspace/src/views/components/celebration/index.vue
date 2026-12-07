<script setup lang="ts">
import { ref } from 'vue'
import { ArtCelebration, ElButton } from '@microsh/ui'
import DemoPage from '../../../components/DemoPage.vue'
const celebration = ref<InstanceType<typeof ArtCelebration> | null>(null)
</script>
<template>
  <DemoPage
    title="礼花"
    description="完成操作后触发一次礼花效果；自动结束并清理画布。"
    import-name="ArtCelebration"
    code="<ArtCelebration ref='celebration' />\n<button @click='celebration?.burst()'>庆祝一下</button>"
    ><div class="demo-panel" style="text-align: center; padding: 52px">
      <h3>一件值得庆祝的事</h3>
      <ElButton type="primary" size="large" @click="celebration?.burst()">播放礼花</ElButton>
    </div>
    <ArtCelebration ref="celebration"
  /></DemoPage>
</template>
