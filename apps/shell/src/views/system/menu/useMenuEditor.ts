import { ref } from 'vue'
import { listMenus } from '@/api/system/options'
import { useCrudEditor, type CrudEditorContext } from '@/composables/crud/useCrudEditor'
import type { AdminRow } from '@/composables/crud/tree'
import { isDemoMode, loadAccess } from '@/session'
import { useManifest } from '@/manifest'

/** 菜单保存后重新获取后端授权路由，避免侧栏与编辑结果不同步。 */
export function useMenuEditor(ctx: CrudEditorContext) {
  const manifest = useManifest()
  const menuOptions = ref<AdminRow[]>([])
  const editor = useCrudEditor(ctx, {
    async loadOptions() {
      if (isDemoMode) return
      const result = await listMenus()
      menuOptions.value = result.data || []
    },
    async changed() {
      await editor.loadOptions()
      await loadAccess(manifest)
    },
    showField(field, _editing, form) {
      return !(
        form.menuType === 'F' &&
        ['path', 'component', 'routeName', 'isFrame', 'isCache', 'query', 'icon'].includes(
          field.key
        )
      )
    }
  })
  return { ...editor, menuOptions }
}
