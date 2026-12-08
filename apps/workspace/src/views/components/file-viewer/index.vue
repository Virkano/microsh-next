<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import { ArtIcon, ElButton, ElDialog, ElInput } from '@microsh/ui'
import { ArtFileViewer, type FileViewerLifecycleContext } from '@microsh/ui/file-viewer'
import DemoPage from '@/components/DemoPage.vue'

// 子应用挂载到其他端口的主应用时，示例文件仍从子应用自身的域名读取。
const assetBase = new URL(import.meta.env.BASE_URL, import.meta.url)
const samplePdfUrl = new URL('file-viewer-demo.pdf', assetBase).href
const sampleWordUrl = new URL('file-viewer-demo.docx', assetBase).href
const urlInput = ref(samplePdfUrl)
const filenameInput = ref('')
const activeUrl = ref(samplePdfUrl)
const activeName = ref('')
const activeFile = shallowRef<File>()
const fileInput = ref<HTMLInputElement>()
const viewerKey = ref(0)
const dialogOpen = ref(false)
const status = ref('示例 PDF 已就绪')

/** 显式更新 key，重复预览同一个地址时也会重新创建渲染实例。 */
function previewUrl() {
  const url = urlInput.value.trim()
  if (!url) {
    status.value = '请先输入文件地址'
    return
  }
  activeFile.value = undefined
  activeUrl.value = url
  activeName.value = filenameInput.value.trim()
  status.value = '正在读取文件地址…'
  viewerKey.value += 1
}

function chooseFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  activeFile.value = file
  activeUrl.value = ''
  activeName.value = ''
  status.value = `正在预览 ${file.name}…`
  viewerKey.value += 1
  // 同一个文件可以连续选择两次。
  input.value = ''
}

function loadSample(url: string, label: string) {
  urlInput.value = url
  filenameInput.value = ''
  activeFile.value = undefined
  activeUrl.value = url
  activeName.value = ''
  status.value = `${label}已就绪`
  viewerKey.value += 1
}

function onLoaded(context: FileViewerLifecycleContext) {
  status.value = `已加载：${context.filename}`
}

function onError(message: string) {
  status.value = `预览失败：${message}`
}
</script>

<template>
  <DemoPage
    title="文件预览"
    description="通过公共 UI 包预览 PDF 和 Office 文件；可传入本地 File 或可直接访问的 URL。"
    import-name="ArtFileViewer"
    import-from="@microsh/ui/file-viewer"
    :code="`import { ArtFileViewer } from '@microsh/ui/file-viewer'\n\n<ArtFileViewer :file='file' :height='560' />\n<ArtFileViewer :url='fileUrl' name='contract.docx' :height='560' />`"
  >
    <div class="file-demo__controls">
      <div class="file-demo__source">
        <ElInput
          v-model="urlInput"
          clearable
          placeholder="输入可直接访问的 PDF / Office 文件地址"
          aria-label="文件地址"
          @keyup.enter="previewUrl"
        >
          <template #prefix><ArtIcon name="ri:link-m" /></template>
        </ElInput>
        <ElButton type="primary" @click="previewUrl">预览地址</ElButton>
      </div>
      <ElInput
        v-model="filenameInput"
        class="file-demo__name"
        placeholder="URL 无扩展名时填写文件名，如 contract.docx"
        aria-label="文件名（可选）"
      />
      <div class="file-demo__actions">
        <input
          ref="fileInput"
          class="file-demo__file-input"
          type="file"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.ofd,.rtf,.odt,.ods,.odp"
          aria-label="选择本地文件"
          @change="chooseFile"
        />
        <ElButton @click="fileInput?.click()">
          <ArtIcon name="ri:upload-2-line" />
          选择本地文件
        </ElButton>
        <ElButton @click="loadSample(samplePdfUrl, 'PDF 示例')">PDF 示例</ElButton>
        <ElButton @click="loadSample(sampleWordUrl, 'Word 示例')">Word 示例</ElButton>
        <ElButton @click="dialogOpen = true">弹窗预览</ElButton>
      </div>
    </div>

    <p class="file-demo__status" role="status">{{ status }}</p>
    <ArtFileViewer
      :key="viewerKey"
      :file="activeFile"
      :url="activeUrl"
      :name="activeName"
      :height="560"
      @load-complete="onLoaded"
      @error="onError"
    />

    <ElDialog v-model="dialogOpen" title="文件预览" width="80vw" destroy-on-close append-to-body>
      <ArtFileViewer :file="activeFile" :url="activeUrl" :name="activeName" height="70vh" />
    </ElDialog>

    <template #notes>
      带登录鉴权的文件应先由业务接口下载，再封装成保留扩展名的 File 传入；跨域 URL
      需要文件服务器允许浏览器访问。
    </template>
  </DemoPage>
</template>

<style scoped>
.file-demo__controls {
  display: grid;
  gap: 12px;
}

.file-demo__source,
.file-demo__actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.file-demo__source :deep(.el-input) {
  flex: 1 1 360px;
  max-width: 680px;
}

.file-demo__file-input {
  display: none;
}

.file-demo__name {
  max-width: 380px;
}

.file-demo__status {
  margin: 16px 0 10px;
  color: var(--microsh-muted);
  font-size: 12px;
}
</style>
