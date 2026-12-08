import { nextTick, ref, type Ref } from 'vue'
import { menuTreeOptions, roleMenuTree } from '@/api/system/options'
import { useCrudEditor, type CrudEditorContext } from '@/composables/crud/useCrudEditor'
import type { AdminRow } from '@/composables/crud/tree'
import { isDemoMode, loadAccess } from '@/session'
import { useManifest } from '@/manifest'

type TreeKey = string | number
type TreeInstance = {
  getCheckedKeys: () => TreeKey[]
  getHalfCheckedKeys: () => TreeKey[]
  setCheckedKeys: (keys: TreeKey[]) => void
  store?: { nodesMap: Record<string, { expanded: boolean }> }
}

function treeKeys(nodes: AdminRow[]): TreeKey[] {
  return nodes.flatMap((node) => [
    node.id as TreeKey,
    ...treeKeys((node.children as AdminRow[] | undefined) || [])
  ])
}

function leafKeys(nodes: AdminRow[], checked: TreeKey[]): TreeKey[] {
  const selected = new Set(checked.map(String))
  const result: TreeKey[] = []
  for (const node of nodes) {
    const children = (node.children as AdminRow[] | undefined) || []
    if (children.length) result.push(...leafKeys(children, checked))
    else if (selected.has(String(node.id))) result.push(node.id as TreeKey)
  }
  return result
}

/** 角色页独有的菜单树、父子联动和半选节点提交逻辑。 */
export function useRoleEditor(ctx: CrudEditorContext) {
  const manifest = useManifest()
  const menuTree = ref<AdminRow[]>([])
  const checkedMenuIds = ref<TreeKey[]>([])
  const menuTreeRef = ref<TreeInstance | null>(null)
  const menuCheckStrictly = ref(false)
  const menuExpanded = ref(false)
  const menuAll = ref(false)
  const bindMenuTree = (instance: unknown) => {
    menuTreeRef.value = instance as TreeInstance | null
  }
  function syncAll(tree: TreeInstance | null, nodes: AdminRow[], target: Ref<boolean>) {
    const selected = new Set(tree?.getCheckedKeys().map(String) || [])
    const keys = treeKeys(nodes)
    target.value = keys.length > 0 && keys.every((key) => selected.has(String(key)))
  }
  function syncMenuAll() {
    syncAll(menuTreeRef.value, menuTree.value, menuAll)
  }
  function setMenuExpanded(value: boolean) {
    menuExpanded.value = value
    Object.values(menuTreeRef.value?.store?.nodesMap || {}).forEach((node) => {
      node.expanded = value
    })
  }
  function setMenuAll(value: boolean) {
    menuAll.value = value
    menuTreeRef.value?.setCheckedKeys(value ? treeKeys(menuTree.value) : [])
  }
  async function setMenuCascade(value: boolean) {
    const checked = menuTreeRef.value?.getCheckedKeys() || []
    const halfChecked = menuTreeRef.value?.getHalfCheckedKeys() || []
    menuCheckStrictly.value = !value
    await nextTick()
    menuTreeRef.value?.setCheckedKeys(value ? checked : [...checked, ...halfChecked])
    syncMenuAll()
  }
  function syncRoleTrees() {
    menuTreeRef.value?.setCheckedKeys(
      menuCheckStrictly.value
        ? checkedMenuIds.value
        : leafKeys(menuTree.value, checkedMenuIds.value)
    )
    syncMenuAll()
  }
  const editor = useCrudEditor(ctx, {
    async loadOptions() {
      if (isDemoMode) return
      const result = await menuTreeOptions()
      menuTree.value = result.data || []
    },
    reset() {
      checkedMenuIds.value = []
      menuCheckStrictly.value = false
      menuExpanded.value = false
      menuAll.value = false
    },
    async loaded(form, _result, row) {
      menuCheckStrictly.value = Boolean(form.menuCheckStrictly)
      const result = await roleMenuTree(row.roleId)
      menuTree.value = (result.menus as AdminRow[]) || menuTree.value
      checkedMenuIds.value = (result.checkedKeys as TreeKey[]) || []
    },
    preparePayload(payload) {
      delete payload.dataScope
      delete payload.deptCheckStrictly
      delete payload.deptIds
      payload.menuIds = menuTreeRef.value
        ? [
            ...new Set([
              ...menuTreeRef.value.getCheckedKeys(),
              ...menuTreeRef.value.getHalfCheckedKeys()
            ])
          ]
        : checkedMenuIds.value
      payload.menuCheckStrictly = menuCheckStrictly.value
    },
    async changed() {
      await editor.loadOptions()
      await loadAccess(manifest)
    }
  })
  return {
    ...editor,
    menuTree,
    checkedMenuIds,
    menuCheckStrictly,
    menuExpanded,
    menuAll,
    bindMenuTree,
    syncMenuAll,
    setMenuExpanded,
    setMenuAll,
    setMenuCascade,
    syncRoleTrees
  }
}
