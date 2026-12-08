<script setup lang="ts">
import { optionsForField } from '@/composables/useDictOptions'
import { reactive, computed } from 'vue'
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
import { dictModule } from '../module'
import { dictDataModule } from '../data-module'
import type { useCrudEditor } from '@/composables/crud/useCrudEditor'

const props = defineProps<{ editor: ReturnType<typeof useCrudEditor>; dictMode: boolean }>()
const state = reactive(props.editor)
const selectedModule = computed(() => (props.dictMode ? dictDataModule : dictModule))
const optionsFor = (key: string) =>
  optionsForField(selectedModule.value.fields.find((field) => field.key === key))
</script>

<template>
  <ElDialog
    v-model="state.dialog"
    :title="(state.editing ? '编辑' : '新增') + selectedModule.title"
    width="680px"
    destroy-on-close
  >
    <ElForm label-position="top" class="admin-form" @submit.prevent="state.save">
      <template v-if="!dictMode">
        <ElFormItem label="字典名称" required>
          <ElInput v-model="state.form.dictName" clearable />
        </ElFormItem>
        <ElFormItem label="字典类型" required>
          <ElInput v-model="state.form.dictType" clearable />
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
      </template>
      <template v-else>
        <ElFormItem label="字典类型" required>
          <ElInput v-model="state.form.dictType" disabled clearable />
        </ElFormItem>
        <ElFormItem label="字典标签" required>
          <ElInput v-model="state.form.dictLabel" clearable />
        </ElFormItem>
        <ElFormItem label="字典键值" required>
          <ElInput v-model="state.form.dictValue" clearable />
        </ElFormItem>
        <ElFormItem label="显示顺序">
          <ElInputNumber v-model="state.form.dictSort" :min="0" controls-position="right" />
        </ElFormItem>
        <ElFormItem label="默认选项">
          <ElSelect v-model="state.form.isDefault" clearable>
            <ElOption
              v-for="option in optionsFor('isDefault')"
              :key="String(option.value)"
              :label="option.label"
              :value="option.value"
            />
          </ElSelect>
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
        <ElFormItem label="样式类">
          <ElInput v-model="state.form.cssClass" clearable />
        </ElFormItem>
        <ElFormItem label="回显样式">
          <ElSelect v-model="state.form.listClass" clearable>
            <ElOption
              v-for="option in optionsFor('listClass')"
              :key="String(option.value)"
              :label="option.label"
              :value="option.value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="备注" class="admin-form__wide">
          <ElInput v-model="state.form.remark" type="textarea" :rows="4" clearable />
        </ElFormItem>
      </template>
    </ElForm>
    <template #footer>
      <ElButton @click="state.dialog = false">取消</ElButton>
      <ElButton type="primary" :loading="state.saving" @click="state.save">保存</ElButton>
    </template>
  </ElDialog>
</template>
