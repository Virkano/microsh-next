<script setup lang="ts">
import { optionsForField } from '@/composables/useDictOptions'
import { reactive } from 'vue'
import { ElButton, ElDialog, ElForm, ElFormItem, ElInput, ElSelect, ElOption } from '@microsh/ui'
import { noticeModule } from '../module'
import type { useCrudEditor } from '@/composables/crud/useCrudEditor'

const props = defineProps<{ editor: ReturnType<typeof useCrudEditor> }>()
const state = reactive(props.editor)
const selectedModule = noticeModule
const optionsFor = (key: string) =>
  optionsForField(selectedModule.fields.find((field) => field.key === key))
</script>

<template>
  <ElDialog
    v-model="state.dialog"
    :title="(state.editing ? '编辑' : '新增') + selectedModule.title"
    width="680px"
    destroy-on-close
  >
    <ElForm label-position="top" class="admin-form" @submit.prevent="state.save">
      <ElFormItem label="公告标题" required>
        <ElInput v-model="state.form.noticeTitle" clearable />
      </ElFormItem>
      <ElFormItem label="公告类型">
        <ElSelect v-model="state.form.noticeType" clearable>
          <ElOption
            v-for="option in optionsFor('noticeType')"
            :key="String(option.value)"
            :label="option.label"
            :value="option.value"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="公告内容" required class="admin-form__wide">
        <ElInput v-model="state.form.noticeContent" type="textarea" :rows="4" clearable />
      </ElFormItem>
      <ElFormItem label="状态">
        <ElSelect v-model="state.form.status" clearable>
          <ElOption
            v-for="option in optionsFor('status')"
            :key="String(option.value)"
            :label="option.label"
            :value="option.value"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="备注" class="admin-form__wide">
        <ElInput v-model="state.form.remark" type="textarea" :rows="4" clearable />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="state.dialog = false">取消</ElButton>
      <ElButton type="primary" :loading="state.saving" @click="state.save">保存</ElButton>
    </template>
  </ElDialog>
</template>
