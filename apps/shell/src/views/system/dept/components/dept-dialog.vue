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
  ElOption,
  ElTreeSelect
} from '@microsh/ui'
import { deptModule } from '../module'
import type { useDeptEditor } from '../useDeptEditor'

const props = defineProps<{ editor: ReturnType<typeof useDeptEditor> }>()
const state = reactive(props.editor)
const selectedModule = deptModule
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
      <ElFormItem label="上级部门">
        <ElTreeSelect
          v-model="state.form.parentId"
          :data="state.deptTree"
          check-strictly
          clearable
          filterable
        />
      </ElFormItem>
      <ElFormItem label="部门名称" required>
        <ElInput v-model="state.form.deptName" clearable />
      </ElFormItem>
      <ElFormItem label="显示顺序" required>
        <ElInputNumber v-model="state.form.orderNum" :min="0" controls-position="right" />
      </ElFormItem>
      <ElFormItem label="负责人">
        <ElInput v-model="state.form.leader" clearable />
      </ElFormItem>
      <ElFormItem label="联系电话">
        <ElInput v-model="state.form.phone" clearable />
      </ElFormItem>
      <ElFormItem label="邮箱">
        <ElInput v-model="state.form.email" clearable />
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
    </ElForm>
    <template #footer>
      <ElButton @click="state.dialog = false">取消</ElButton>
      <ElButton type="primary" :loading="state.saving" @click="state.save">保存</ElButton>
    </template>
  </ElDialog>
</template>
