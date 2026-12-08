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
  ElTreeSelect,
  ArtIconPicker
} from '@microsh/ui'
import { menuModule } from '../module'
import { normalizeMenuIcon } from '@microsh/core/ruoyi'
import { makeTree } from '@/composables/crud/tree'
import type { useMenuEditor } from '../useMenuEditor'

const props = defineProps<{ editor: ReturnType<typeof useMenuEditor> }>()
const state = reactive(props.editor)
const selectedModule = menuModule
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
      <ElFormItem label="上级菜单">
        <ElTreeSelect
          v-model="state.form.parentId"
          :data="[
            {
              value: 0,
              label: '顶级菜单',
              children: makeTree(state.menuOptions, 'menuId', 'menuName')
            }
          ]"
          check-strictly
          clearable
          filterable
        />
      </ElFormItem>
      <ElFormItem label="菜单类型" required>
        <ElSelect v-model="state.form.menuType" clearable>
          <ElOption
            v-for="option in optionsFor('menuType')"
            :key="String(option.value)"
            :label="option.label"
            :value="option.value"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="菜单名称" required>
        <ElInput v-model="state.form.menuName" clearable />
      </ElFormItem>
      <ElFormItem label="显示顺序" required>
        <ElInputNumber v-model="state.form.orderNum" :min="0" controls-position="right" />
      </ElFormItem>
      <ElFormItem label="路由地址" v-if="state.form.menuType !== 'F'">
        <ElInput v-model="state.form.path" clearable />
      </ElFormItem>
      <ElFormItem label="组件标识" v-if="state.form.menuType !== 'F'">
        <ElInput v-model="state.form.component" clearable />
      </ElFormItem>
      <ElFormItem label="路由名称" v-if="state.form.menuType !== 'F'">
        <ElInput v-model="state.form.routeName" clearable />
      </ElFormItem>
      <ElFormItem label="权限字符">
        <ElInput v-model="state.form.perms" clearable />
      </ElFormItem>
      <ElFormItem label="图标" v-if="state.form.menuType !== 'F'">
        <ArtIconPicker v-model="state.form.icon" :normalize="normalizeMenuIcon" />
      </ElFormItem>
      <ElFormItem label="路由参数" v-if="state.form.menuType !== 'F'">
        <ElInput v-model="state.form.query" clearable />
      </ElFormItem>
      <ElFormItem label="外链" v-if="state.form.menuType !== 'F'">
        <ElSelect v-model="state.form.isFrame" clearable>
          <ElOption
            v-for="option in optionsFor('isFrame')"
            :key="String(option.value)"
            :label="option.label"
            :value="option.value"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="缓存" v-if="state.form.menuType !== 'F'">
        <ElSelect v-model="state.form.isCache" clearable>
          <ElOption
            v-for="option in optionsFor('isCache')"
            :key="String(option.value)"
            :label="option.label"
            :value="option.value"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="显示">
        <ElSelect v-model="state.form.visible" clearable>
          <ElOption
            v-for="option in optionsFor('visible')"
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
