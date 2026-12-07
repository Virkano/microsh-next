<script setup lang="ts">
import { reactive } from "vue";
import { normalizeMenuIcon } from "@microsh/core/ruoyi";
import {
  ArtIconPicker,
  ElButton,
  ElCheckbox,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElInputNumber,
  ElOption,
  ElSelect,
  ElTree,
  ElTreeSelect,
} from "@microsh/ui";
import type { Module } from "../module-schema";
import { makeTree } from "../tree";
import type { useAdminEditor } from "../useAdminEditor";

const props = defineProps<{
  editor: ReturnType<typeof useAdminEditor>;
  module: Module;
  moduleKey: string;
  dictMode: boolean;
}>();
const state = reactive(props.editor);
</script>

<template>
  <ElDialog
    v-model="state.dialog"
    :title="`${state.editing ? '编辑' : '新增'}${module.title}`"
    :width="moduleKey === 'role' ? '780px' : '680px'"
    destroy-on-close
    @opened="state.syncRoleTrees"
  >
    <ElForm
      label-position="top"
      class="admin-form"
      @submit.prevent="state.save"
    >
      <ElFormItem
        v-for="field in state.visibleFields"
        :key="field.key"
        :label="field.label"
        :required="field.required"
      >
        <ArtIconPicker
          v-if="field.key === 'icon'"
          v-model="state.form[field.key]"
          :normalize="normalizeMenuIcon"
        />
        <ElInput
          v-else-if="
            !field.kind || ['text', 'password', 'textarea'].includes(field.kind)
          "
          v-model="state.form[field.key]"
          :type="
            field.kind === 'password'
              ? 'password'
              : field.kind === 'textarea'
                ? 'textarea'
                : 'text'
          "
          :rows="field.kind === 'textarea' ? 4 : undefined"
          :disabled="dictMode && field.key === 'dictType'"
          clearable
        />
        <ElInputNumber
          v-else-if="field.kind === 'number'"
          v-model="state.form[field.key]"
          :min="0"
          controls-position="right"
        />
        <ElSelect
          v-else-if="field.kind === 'select'"
          v-model="state.form[field.key]"
          clearable
          ><ElOption
            v-for="option in field.options"
            :key="option.value"
            :label="option.label"
            :value="option.value"
        /></ElSelect>
        <ElTreeSelect
          v-else-if="field.kind === 'dept' || field.kind === 'parentDept'"
          v-model="state.form[field.key]"
          :data="state.deptTree"
          check-strictly
          clearable
          filterable
        />
        <ElTreeSelect
          v-else-if="field.kind === 'parentMenu'"
          v-model="state.form[field.key]"
          :data="[
            {
              value: 0,
              label: '顶级菜单',
              children: makeTree(state.menuOptions, 'menuId', 'menuName'),
            },
          ]"
          check-strictly
          clearable
          filterable
        />
        <ElSelect
          v-else-if="field.kind === 'roles' || field.kind === 'posts'"
          v-model="state.form[field.key]"
          multiple
          filterable
          clearable
          ><ElOption
            v-for="option in field.kind === 'roles' ? state.roles : state.posts"
            :key="String(option[field.kind === 'roles' ? 'roleId' : 'postId'])"
            :label="
              String(option[field.kind === 'roles' ? 'roleName' : 'postName'])
            "
            :value="
              String(option[field.kind === 'roles' ? 'roleId' : 'postId'])
            "
        /></ElSelect>
      </ElFormItem>
      <template v-if="moduleKey === 'role'">
        <ElFormItem label="菜单权限" class="admin-permission-field">
          <div class="admin-permission-actions">
            <ElCheckbox :model-value="state.menuExpanded" @change="state.setMenuExpanded(Boolean($event))">展开全部</ElCheckbox>
            <ElCheckbox :model-value="state.menuAll" @change="state.setMenuAll(Boolean($event))">全选</ElCheckbox>
            <ElCheckbox :model-value="!state.menuCheckStrictly" @change="state.setMenuCascade(Boolean($event))">父子联动</ElCheckbox>
          </div>
          <ElTree
            :ref="state.bindMenuTree"
            :data="state.menuTree"
            node-key="id"
            show-checkbox
            :default-expand-all="false"
            :check-strictly="state.menuCheckStrictly"
            :props="{ label: 'label', children: 'children' }"
            class="admin-permission-tree"
            @check="state.syncMenuAll"
          />
        </ElFormItem>
      </template>
    </ElForm>
    <template #footer
      ><ElButton @click="state.dialog = false">取消</ElButton
      ><ElButton type="primary" :loading="state.saving" @click="state.save"
        >保存</ElButton
      ></template
    >
  </ElDialog>
</template>

<style scoped>
.admin-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 18px;
}

.admin-form :deep(.el-form-item) {
  margin-bottom: 18px;
}

.admin-form :deep(.el-form-item:nth-child(2n + 1):last-child) {
  grid-column: 1/-1;
}

.admin-form :deep(.el-select),
.admin-form :deep(.el-tree-select),
.admin-form :deep(.el-input-number) {
  width: 100%;
}

.admin-permission-tree {
  width: 100%;
  max-height: 300px;
  overflow: auto;
  border: 1px solid var(--art-card-border);
  border-radius: 6px;
  padding: 8px;
}

.admin-permission-field {
  grid-column: 1 / -1;
}

.admin-permission-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 20px;
  width: 100%;
  margin-bottom: 10px;
}

.admin-permission-actions :deep(.el-checkbox) {
  margin-right: 0;
}

@media (max-width: 700px) {
  .admin-form {
    grid-template-columns: 1fr;
  }
}
</style>
