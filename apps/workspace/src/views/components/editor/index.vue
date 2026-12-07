<script setup lang="ts">
import { ref } from 'vue'
import { ArtRichEditor } from '@microsh/ui/editor'
import '@microsh/ui/editor.css'
import DemoPage from '../../../components/DemoPage.vue'
const html = ref('<p>欢迎使用 <strong>Microsh</strong> 富文本编辑器。</p>')
</script>
<template>
  <DemoPage
    title="富文本编辑器"
    description="编辑内容通过 v-model 交给业务页面保存；图片上传由业务接入。"
    import-name="ArtRichEditor"
    import-from="@microsh/ui/editor"
    code="import '@microsh/ui/editor.css'\n<ArtRichEditor v-model='html' :height='300' />"
    ><ArtRichEditor v-model="html" :height="300" />
    <details style="margin-top: 18px">
      <summary>查看当前 HTML</summary>
      <pre class="demo-page__code"><code>{{ html }}</code></pre>
    </details></DemoPage
  >
</template>
