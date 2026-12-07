<script setup lang="ts">
import { reactive, ref } from 'vue'
import {
  ElButton,
  ElForm,
  ElFormItem,
  ElInput,
  ElOption,
  ElSelect,
  ElSwitch,
  ElMessage
} from '@microsh/ui'
import DemoPage from '../../../components/DemoPage.vue'
const form = reactive({ name: '', department: '', enabled: true, note: '' })
const submitted = ref('')
const formRef = ref<InstanceType<typeof ElForm> | null>(null)
async function submit() {
  try {
    await formRef.value?.validate()
    submitted.value = JSON.stringify(form, null, 2)
    ElMessage.success('表单校验通过')
  } catch {
    submitted.value = ''
  }
}
</script>
<template>
  <DemoPage
    title="表单"
    description="字段校验、不同控件组合和提交反馈。"
    code="<ElForm :model='form' :rules='rules'>\n  <ElFormItem prop='name'><ElInput v-model='form.name' /></ElFormItem>\n</ElForm>"
    ><div class="demo-grid">
      <div class="demo-panel">
        <h3>编辑资料</h3>
        <ElForm
          ref="formRef"
          :model="form"
          label-width="72px"
          :rules="{
            name: [{ required: true, message: '请输入姓名' }],
            department: [{ required: true, message: '请选择部门' }]
          }"
          @submit.prevent="submit"
          ><ElFormItem label="姓名" prop="name"
            ><ElInput v-model="form.name" placeholder="请输入姓名" /></ElFormItem
          ><ElFormItem label="部门" prop="department"
            ><ElSelect v-model="form.department" placeholder="请选择部门"
              ><ElOption label="研发部" value="研发部" /><ElOption
                label="设计部"
                value="设计部" /></ElSelect></ElFormItem
          ><ElFormItem label="启用"><ElSwitch v-model="form.enabled" /></ElFormItem
          ><ElFormItem label="备注"><ElInput v-model="form.note" type="textarea" /></ElFormItem
          ><ElFormItem
            ><ElButton type="primary" native-type="submit">提交</ElButton></ElFormItem
          ></ElForm
        >
      </div>
      <div class="demo-panel">
        <h3>提交结果</h3>
        <pre>{{ submitted || '填写后点击提交查看结构化结果' }}</pre>
      </div>
    </div></DemoPage
  >
</template>
