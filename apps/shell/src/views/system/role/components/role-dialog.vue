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
  ElCheckbox,
  ElTree
} from '@microsh/ui'
import { roleModule } from '../module'
import type { useRoleEditor } from '../useRoleEditor'

const props = defineProps<{ editor: ReturnType<typeof useRoleEditor> }>()
const state = reactive(props.editor)
const selectedModule = roleModule
const optionsFor = (key: string) =>
  optionsForField(selectedModule.fields.find((field) => field.key === key))
</script>

<template>
  <ElDialog
    v-model="state.dialog"
    :title="(state.editing ? '编辑' : '新增') + selectedModule.title"
    width="780px"
    destroy-on-close
    @opened="state.syncRoleTrees"
  >
    <ElForm label-position="top" class="admin-form" @submit.prevent="state.save">
      <ElFormItem label="角色名称" required>
        <ElInput v-model="state.form.roleName" clearable />
      </ElFormItem>
      <ElFormItem label="权限字符" required>
        <ElInput v-model="state.form.roleKey" clearable />
      </ElFormItem>
      <ElFormItem label="显示顺序" required>
        <ElInputNumber v-model="state.form.roleSort" :min="0" controls-position="right" />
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
      <ElFormItem label="菜单权限" class="admin-permission-field">
        <div class="admin-permission-actions">
          <ElCheckbox
            :model-value="state.menuExpanded"
            @change="state.setMenuExpanded(Boolean($event))"
          >
            展开全部
          </ElCheckbox>
          <ElCheckbox :model-value="state.menuAll" @change="state.setMenuAll(Boolean($event))">
            全选
          </ElCheckbox>
          <ElCheckbox
            :model-value="!state.menuCheckStrictly"
            @change="state.setMenuCascade(Boolean($event))"
          >
            父子联动
          </ElCheckbox>
        </div>
        <ElTree
          :ref="state.bindMenuTree"
          :data="state.menuTree"
          node-key="id"
          show-checkbox
          :check-strictly="state.menuCheckStrictly"
          :props="{ label: 'label', children: 'children' }"
          class="admin-permission-tree"
          @check="state.syncMenuAll"
        />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="state.dialog = false">取消</ElButton>
      <ElButton type="primary" :loading="state.saving" @click="state.save">保存</ElButton>
    </template>
  </ElDialog>
</template>
