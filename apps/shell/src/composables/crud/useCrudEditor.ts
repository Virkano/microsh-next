import { computed, reactive, ref, type ComputedRef, type Ref } from 'vue'
import { ElMessage, ElMessageBox } from '@microsh/ui'
import { deleteRecords, getRecord, saveRecord } from '@/api/crud'
import { errorMessage, isCancelled } from './errors'
import type { Field, Module } from './schema'
import type { AdminRow } from './tree'

/** 通用编辑器仅管理表单生命周期；模块专属字段和权限树由页面提供钩子。 */
export interface CrudEditorContext {
  module: ComputedRef<Module>
  can: (action: string) => boolean
  load: () => Promise<void>
  error: Ref<string>
}

export interface CrudEditorHooks {
  loadOptions?: () => Promise<void>
  reset?: (form: AdminRow) => void
  loaded?: (form: AdminRow, result: Record<string, unknown>, row: AdminRow) => Promise<void> | void
  preparePayload?: (payload: AdminRow, editing: boolean) => void
  changed?: () => Promise<void>
  showField?: (field: Field, editing: boolean, form: AdminRow) => boolean
}

export function useCrudEditor(ctx: CrudEditorContext, hooks: CrudEditorHooks = {}) {
  const saving = ref(false)
  const dialog = ref(false)
  const editing = ref(false)
  const form = reactive<Record<string, any>>({})
  const visibleFields = computed(() =>
    ctx.module.value.fields.filter((field) => hooks.showField?.(field, editing.value, form) ?? true)
  )

  async function loadOptions() {
    if (!hooks.loadOptions) return
    try {
      await hooks.loadOptions()
    } catch (cause) {
      ctx.error.value = errorMessage(cause)
    }
  }
  function resetForm() {
    for (const key of Object.keys(form)) delete form[key]
    Object.assign(form, ctx.module.value.defaults || {})
    hooks.reset?.(form)
  }
  function add(parent?: AdminRow) {
    resetForm()
    editing.value = false
    if (parent && ctx.module.value.tree) form.parentId = parent[ctx.module.value.id]
    dialog.value = true
  }
  async function edit(row: AdminRow) {
    if (!ctx.can('query')) {
      ElMessage.warning('缺少查询详情权限')
      return
    }
    resetForm()
    editing.value = true
    try {
      const result = await getRecord<AdminRow>(ctx.module.value.api, row[ctx.module.value.id])
      Object.assign(form, result.data || row)
      await hooks.loaded?.(form, result, row)
      dialog.value = true
    } catch (cause) {
      ElMessage.error(errorMessage(cause))
    }
  }
  async function save() {
    if (saving.value) return
    for (const field of visibleFields.value.filter((item) => item.required)) {
      if (form[field.key] === '' || form[field.key] === undefined || form[field.key] === null) {
        ElMessage.warning(`请填写${field.label}`)
        return
      }
    }
    saving.value = true
    try {
      const payload: AdminRow = { ...form }
      delete payload.children
      delete payload.parentName
      hooks.preparePayload?.(payload, editing.value)
      await saveRecord(ctx.module.value.api, payload, editing.value)
      ElMessage.success(editing.value ? '修改成功' : '新增成功')
      dialog.value = false
      await ctx.load()
      await hooks.changed?.()
    } catch (cause) {
      ElMessage.error(errorMessage(cause))
    } finally {
      saving.value = false
    }
  }
  async function remove(row: AdminRow) {
    try {
      await ElMessageBox.confirm(
        `确定删除「${row[ctx.module.value.fields.find((item) => item.required)?.key || ctx.module.value.id] || row[ctx.module.value.id]}」吗？`,
        '删除确认',
        { type: 'warning' }
      )
      await deleteRecords(ctx.module.value.api, row[ctx.module.value.id])
      ElMessage.success('删除成功')
      await ctx.load()
      await hooks.changed?.()
    } catch (cause) {
      if (!isCancelled(cause)) ElMessage.error(errorMessage(cause))
    }
  }
  return { saving, dialog, editing, form, visibleFields, loadOptions, add, edit, save, remove }
}
