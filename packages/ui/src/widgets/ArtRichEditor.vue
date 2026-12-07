<script setup lang="ts">
import { shallowRef, onBeforeUnmount } from 'vue'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import type { IDomEditor } from '@wangeditor/editor'

const model = defineModel<string>({ default: '' })
const props = withDefaults(
  defineProps<{ placeholder?: string; height?: number; readonly?: boolean }>(),
  { placeholder: '请输入内容…', height: 280, readonly: false }
)
const editor = shallowRef<IDomEditor>()
const onCreated = (instance: IDomEditor) => {
  editor.value = instance
  if (props.readonly) instance.disable()
}
onBeforeUnmount(() => editor.value?.destroy())
</script>
<template>
  <div class="art-rich-editor">
    <Toolbar
      :editor="editor"
      mode="default"
      :default-config="{ excludeKeys: ['uploadImage', 'uploadVideo'] }"
    />
    <Editor
      v-model="model"
      :style="{ height: `${height}px`, overflowY: 'auto' }"
      mode="default"
      :default-config="{ placeholder }"
      @on-created="onCreated"
    />
  </div>
</template>
