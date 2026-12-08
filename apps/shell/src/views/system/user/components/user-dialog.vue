<script setup lang="ts">
import { optionsForField } from '@/composables/useDictOptions'
import { reactive } from 'vue'
import {
  ElButton,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElSelect,
  ElOption,
  ElTreeSelect
} from '@microsh/ui'
import { userModule } from '../module'
import type { useUserEditor } from '../useUserEditor'

const props = defineProps<{ editor: ReturnType<typeof useUserEditor> }>()
const state = reactive(props.editor)
const selectedModule = userModule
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
      <ElFormItem label="登录账号" required>
        <ElInput v-model="state.form.userName" clearable />
      </ElFormItem>
      <ElFormItem label="用户昵称" required>
        <ElInput v-model="state.form.nickName" clearable />
      </ElFormItem>
      <ElFormItem label="登录密码" required v-if="!state.editing">
        <ElInput v-model="state.form.password" type="password" clearable />
      </ElFormItem>
      <ElFormItem label="所属部门">
        <ElTreeSelect
          v-model="state.form.deptId"
          :data="state.deptTree"
          check-strictly
          clearable
          filterable
        />
      </ElFormItem>
      <ElFormItem label="手机号码">
        <ElInput v-model="state.form.phonenumber" clearable />
      </ElFormItem>
      <ElFormItem label="邮箱">
        <ElInput v-model="state.form.email" clearable />
      </ElFormItem>
      <ElFormItem label="性别">
        <ElSelect v-model="state.form.sex" clearable>
          <ElOption
            v-for="option in optionsFor('sex')"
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
      <ElFormItem label="岗位">
        <ElSelect v-model="state.form.postIds" multiple filterable clearable>
          <ElOption
            v-for="option in state.posts"
            :key="String(option.postId)"
            :label="String(option.postName)"
            :value="String(option.postId)"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="角色">
        <ElSelect v-model="state.form.roleIds" multiple filterable clearable>
          <ElOption
            v-for="option in state.roles"
            :key="String(option.roleId)"
            :label="String(option.roleName)"
            :value="String(option.roleId)"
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
