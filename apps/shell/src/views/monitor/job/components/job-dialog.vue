<script setup lang="ts">
import { optionsForField } from '@/composables/useDictOptions'
import { reactive } from 'vue'
import { ElButton, ElDialog, ElForm, ElFormItem, ElInput, ElSelect, ElOption } from '@microsh/ui'
import { jobModule } from '../module'
import type { useCrudEditor } from '@/composables/crud/useCrudEditor'

const props = defineProps<{ editor: ReturnType<typeof useCrudEditor> }>()
const state = reactive(props.editor)
const selectedModule = jobModule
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
      <ElFormItem label="任务名称" required>
        <ElInput v-model="state.form.jobName" clearable />
      </ElFormItem>
      <ElFormItem label="任务分组" required>
        <ElSelect v-model="state.form.jobGroup" clearable>
          <ElOption
            v-for="option in optionsFor('jobGroup')"
            :key="String(option.value)"
            :label="option.label"
            :value="option.value"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="调用目标" required>
        <ElInput v-model="state.form.invokeTarget" clearable />
      </ElFormItem>
      <ElFormItem label="Cron 表达式" required>
        <ElInput v-model="state.form.cronExpression" clearable />
      </ElFormItem>
      <ElFormItem label="错过执行">
        <ElSelect v-model="state.form.misfirePolicy" clearable>
          <ElOption
            v-for="option in optionsFor('misfirePolicy')"
            :key="String(option.value)"
            :label="option.label"
            :value="option.value"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="并发执行">
        <ElSelect v-model="state.form.concurrent" clearable>
          <ElOption
            v-for="option in optionsFor('concurrent')"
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
    </ElForm>
    <template #footer>
      <ElButton @click="state.dialog = false">取消</ElButton>
      <ElButton type="primary" :loading="state.saving" @click="state.save">保存</ElButton>
    </template>
  </ElDialog>
</template>
