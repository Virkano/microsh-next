<script setup lang="ts">
import { optionsForField } from '@/composables/useDictOptions'
import { reactive } from 'vue'
import {
  ElButton,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElInputNumber,
  ElSelect,
  ElOption
} from '@microsh/ui'
import { postModule } from '../module'
import type { useCrudEditor } from '@/composables/crud/useCrudEditor'

const props = defineProps<{ editor: ReturnType<typeof useCrudEditor> }>()
const state = reactive(props.editor)
const selectedModule = postModule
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
      <ElFormItem label="岗位编码" required>
        <ElInput v-model="state.form.postCode" clearable />
      </ElFormItem>
      <ElFormItem label="岗位名称" required>
        <ElInput v-model="state.form.postName" clearable />
      </ElFormItem>
      <ElFormItem label="显示顺序" required>
        <ElInputNumber v-model="state.form.postSort" :min="0" controls-position="right" />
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
