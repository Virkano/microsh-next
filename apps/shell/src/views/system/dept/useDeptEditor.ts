import { ref } from 'vue'
import { listDepartments } from '@/api/system/options'
import { useCrudEditor, type CrudEditorContext } from '@/composables/crud/useCrudEditor'
import { makeTree, type AdminRow } from '@/composables/crud/tree'
import { isDemoMode, loadAccess } from '@/session'
import { useManifest } from '@/manifest'

/** 部门页负责自己的层级选项和保存后的权限刷新。 */
export function useDeptEditor(ctx: CrudEditorContext) {
  const manifest = useManifest()
  const deptOptions = ref<AdminRow[]>([])
  const deptTree = ref<AdminRow[]>([])
  const editor = useCrudEditor(ctx, {
    async loadOptions() {
      if (isDemoMode) return
      const result = await listDepartments()
      deptOptions.value = result.data || []
      deptTree.value = makeTree(deptOptions.value, 'deptId', 'deptName')
    },
    reset(form) {
      form.parentId =
        deptOptions.value.find((item) => item.parentId === 0)?.deptId ||
        deptOptions.value[0]?.deptId
    },
    async changed() {
      await editor.loadOptions()
      await loadAccess(manifest)
    }
  })
  return { ...editor, deptOptions, deptTree }
}
