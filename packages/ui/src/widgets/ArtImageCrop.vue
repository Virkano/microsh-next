<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

/** 浏览器内裁剪，不上传图片；业务应用可将导出的 Blob 自行提交到服务端。 */
const props = withDefaults(
  defineProps<{ src?: string; aspectRatio?: number; outputWidth?: number }>(),
  {
    src: '',
    aspectRatio: 16 / 9,
    outputWidth: 960
  }
)
const emit = defineEmits<{ crop: [blob: Blob]; error: [error: Error] }>()
const image = ref<HTMLImageElement | null>(null)
const preview = ref('')
const zoom = ref(1)
const origin = ref({ x: 0.5, y: 0.5 })
const dragging = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)
let objectUrl = ''
let pointerStart = { x: 0, y: 0, originX: 0, originY: 0 }
const source = ref(props.src)
const aspect = computed(() => Math.max(0.2, props.aspectRatio))

watch(
  () => props.src,
  (value) => {
    if (value) source.value = value
  }
)
watch(
  [source, zoom, origin, aspect],
  () => {
    void renderPreview()
  },
  { deep: true }
)
onBeforeUnmount(() => {
  if (objectUrl) URL.revokeObjectURL(objectUrl)
})

function chooseFile(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  if (!file.type.startsWith('image/')) {
    emit('error', new Error('请选择图片文件'))
    return
  }
  if (objectUrl) URL.revokeObjectURL(objectUrl)
  objectUrl = URL.createObjectURL(file)
  source.value = objectUrl
  zoom.value = 1
  origin.value = { x: 0.5, y: 0.5 }
}
function onPointerDown(event: PointerEvent) {
  if (!source.value) return
  dragging.value = true
  pointerStart = {
    x: event.clientX,
    y: event.clientY,
    originX: origin.value.x,
    originY: origin.value.y
  }
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
}
function onPointerMove(event: PointerEvent) {
  if (!dragging.value) return
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect()
  origin.value = {
    x: Math.max(
      0,
      Math.min(1, pointerStart.originX - (event.clientX - pointerStart.x) / box.width / zoom.value)
    ),
    y: Math.max(
      0,
      Math.min(1, pointerStart.originY - (event.clientY - pointerStart.y) / box.height / zoom.value)
    )
  }
}
function draw(): HTMLCanvasElement | null {
  const img = image.value
  if (!img?.complete || !img.naturalWidth) return null
  const width = Math.max(1, Math.round(props.outputWidth))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = Math.round(width / aspect.value)
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const imageAspect = img.naturalWidth / img.naturalHeight
  // 网格留出 12% 边距，导出区域与页面上可见的裁剪框保持一致。
  const cropWidth =
    (Math.min(img.naturalWidth, img.naturalHeight * aspect.value) * 0.76) / zoom.value
  const cropHeight = cropWidth / aspect.value
  const x = Math.max(
    0,
    Math.min(img.naturalWidth - cropWidth, origin.value.x * img.naturalWidth - cropWidth / 2)
  )
  const y = Math.max(
    0,
    Math.min(img.naturalHeight - cropHeight, origin.value.y * img.naturalHeight - cropHeight / 2)
  )
  if (imageAspect > 0)
    ctx.drawImage(img, x, y, cropWidth, cropHeight, 0, 0, canvas.width, canvas.height)
  return canvas
}
async function renderPreview() {
  const canvas = draw()
  if (!canvas) return
  try {
    preview.value = canvas.toDataURL('image/png')
  } catch {
    emit('error', new Error('图片不允许跨域裁剪'))
  }
}
function exportImage() {
  const canvas = draw()
  canvas?.toBlob((blob) => {
    if (blob) emit('crop', blob)
  }, 'image/png')
}
function reset() {
  source.value = ''
  preview.value = ''
  if (fileInput.value) fileInput.value.value = ''
}
defineExpose({ open: () => fileInput.value?.click(), exportImage, reset })
</script>

<template>
  <div class="art-image-crop">
    <div
      class="art-image-crop__stage"
      :style="{ aspectRatio: String(aspect) }"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="dragging = false"
      @pointercancel="dragging = false"
    >
      <img
        v-if="source"
        ref="image"
        :src="source"
        alt="待裁剪图片"
        draggable="false"
        :style="{
          transform: `scale(${zoom})`,
          objectPosition: `${origin.x * 100}% ${origin.y * 100}%`
        }"
        @load="renderPreview"
        @error="emit('error', new Error('图片加载失败'))"
      />
      <span v-else>选择图片后可拖动并调整裁剪范围</span>
      <div class="art-image-crop__grid" aria-hidden="true" />
    </div>
    <div class="art-image-crop__tools">
      <input ref="fileInput" type="file" accept="image/*" hidden @change="chooseFile" />
      <button type="button" @click="fileInput?.click()">选择图片</button>
      <label>
        缩放
        <input v-model.number="zoom" type="range" min="1" max="3" step="0.05" :disabled="!source" />
      </label>
      <button type="button" :disabled="!source" @click="exportImage">导出 PNG</button>
      <button type="button" :disabled="!source" @click="reset">清除</button>
    </div>
    <div v-if="preview" class="art-image-crop__preview">
      <strong>预览效果</strong>
      <img :src="preview" alt="裁剪预览" />
    </div>
  </div>
</template>
