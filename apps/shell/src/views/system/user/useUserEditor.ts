import { ref } from 'vue'
import { listDepartments, userFormOptions } from '@/api/system/options'
import { useCrudEditor, type CrudEditorContext } from '@/composables/crud/useCrudEditor'
import { makeTree, type AdminRow } from '@/composables/crud/tree'
import { isDemoMode } from '@/session'

/** 用户页独有的部门、岗位和角色选项。 */
export function useUserEditor(ctx: CrudEditorContext) {
  const deptTree = ref<AdminRow[]>([])
  const roles = ref<AdminRow[]>([])
  const posts = ref<AdminRow[]>([])
  const editor = useCrudEditor(ctx, {
    async loadOptions() {
      if (isDemoMode) return
      const [departments, options] = await Promise.all([listDepartments(), userFormOptions()])
      deptTree.value = makeTree(departments.data || [], 'deptId', 'deptName')
      roles.value = (options.roles as AdminRow[] | undefined) || []
      posts.value = (options.posts as AdminRow[] | undefined) || []
    },
    reset(form) {
      form.roleIds = []
      form.postIds = []
    },
    loaded(form, result) {
      form.roleIds = ((result.roleIds as (string | number)[]) || []).map(String)
      form.postIds = ((result.postIds as (string | number)[]) || []).map(String)
      delete form.password
    },
    preparePayload(payload, editing) {
      if (editing) delete payload.password
    },
    showField(field, editing) {
      return !(field.key === 'password' && editing)
    }
  })
  return { ...editor, deptTree, roles, posts }
}
