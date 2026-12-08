<script setup lang="ts">
import { ref } from 'vue'
import { ArtDragVerify, ElButton, ElTag } from '@microsh/ui'
import DemoPage from '@/components/DemoPage.vue'

const verified = ref(false)
</script>

<template>
  <DemoPage
    title="拖拽验证"
    description="支持鼠标、触摸和键盘操作；验证完成后更新 v-model 并触发 verified 事件。"
    import-name="ArtDragVerify"
    code="<ArtDragVerify v-model='verified' @verified='submitAfterVerify' />"
  >
    <div style="max-width: 420px">
      <ArtDragVerify v-model="verified" />
    </div>
    <div class="demo-row" style="margin-top: 20px">
      <ElTag :type="verified ? 'success' : 'info'">{{ verified ? '已验证' : '待验证' }}</ElTag>
      <ElButton :disabled="!verified" type="primary">验证后可提交</ElButton>
      <ElButton @click="verified = false">重置</ElButton>
    </div>
    <template #notes>这属于前端交互校验；需要防刷或安全验证时，仍须接入服务端校验。</template>
  </DemoPage>
</template>
