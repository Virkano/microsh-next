import {
  computed,
  nextTick,
  reactive,
  ref,
  type ComputedRef,
  type Ref,
} from "vue";
import { ElMessage, ElMessageBox } from "@microsh/ui";
import { api } from "./api";
import { errorMessage, isCancelled } from "./errors";
import { modules, type Module } from "./modules";
import { makeTree, type AdminRow } from "./tree";
import { isDemoMode, loadAccess } from "../session";
import { useManifest } from "../manifest";

interface EditorContext {
  moduleKey: () => string;
  module: ComputedRef<Module>;
  dictMode: Ref<boolean>;
  selectedDict: Ref<string>;
  can: (action: string) => boolean;
  load: () => Promise<void>;
  error: Ref<string>;
}
type TreeKey = string | number;
type TreeInstance = {
  getCheckedKeys: () => TreeKey[];
  getHalfCheckedKeys: () => TreeKey[];
  setCheckedKeys: (keys: TreeKey[]) => void;
  store?: { nodesMap: Record<string, { expanded: boolean }> };
};

function treeKeys(nodes: AdminRow[]): TreeKey[] {
  return nodes.flatMap((node) => [node.id as TreeKey, ...treeKeys((node.children as AdminRow[] | undefined) || [])]);
}

function leafKeys(nodes: AdminRow[], checked: TreeKey[]): TreeKey[] {
  const selected = new Set(checked.map(String));
  const result: TreeKey[] = [];
  for (const node of nodes) {
    const children = (node.children as AdminRow[] | undefined) || [];
    if (children.length) result.push(...leafKeys(children, checked));
    else if (selected.has(String(node.id))) result.push(node.id as TreeKey);
  }
  return result;
}

export function useAdminEditor(ctx: EditorContext) {
  const manifest = useManifest();
  const saving = ref(false);
  const dialog = ref(false);
  const editing = ref(false);
  const form = reactive<Record<string, any>>({});
  const deptOptions = ref<AdminRow[]>([]);
  const menuOptions = ref<AdminRow[]>([]);
  const roles = ref<AdminRow[]>([]);
  const posts = ref<AdminRow[]>([]);
  const menuTree = ref<AdminRow[]>([]);
  const deptTree = ref<AdminRow[]>([]);
  const menuCheckStrictly = ref(false);
  const menuExpanded = ref(false);
  const menuAll = ref(false);
  const menuTreeRef = ref<TreeInstance | null>(null);
  const checkedMenuIds = ref<(string | number)[]>([]);
  const bindMenuTree = (instance: unknown) => {
    menuTreeRef.value = instance as TreeInstance | null;
  };
  function syncAll(tree: TreeInstance | null, nodes: AdminRow[], target: Ref<boolean>) {
    const selected = new Set(tree?.getCheckedKeys().map(String) || []);
    const keys = treeKeys(nodes);
    target.value = keys.length > 0 && keys.every(key => selected.has(String(key)));
  }
  function syncMenuAll() { syncAll(menuTreeRef.value, menuTree.value, menuAll); }
  function setExpanded(tree: TreeInstance | null, expanded: boolean) {
    Object.values(tree?.store?.nodesMap || {}).forEach(node => { node.expanded = expanded; });
  }
  function setMenuExpanded(value: boolean) { menuExpanded.value = value; setExpanded(menuTreeRef.value, value); }
  function setMenuAll(value: boolean) {
    menuAll.value = value;
    menuTreeRef.value?.setCheckedKeys(value ? treeKeys(menuTree.value) : []);
  }
  async function setMenuCascade(value: boolean) {
    const checked = menuTreeRef.value?.getCheckedKeys() || [];
    const halfChecked = menuTreeRef.value?.getHalfCheckedKeys() || [];
    menuCheckStrictly.value = !value;
    await nextTick();
    menuTreeRef.value?.setCheckedKeys(value ? checked : [...checked, ...halfChecked]);
    syncMenuAll();
  }
  function syncRoleTrees() {
    menuTreeRef.value?.setCheckedKeys(menuCheckStrictly.value
      ? checkedMenuIds.value : leafKeys(menuTree.value, checkedMenuIds.value));
    syncMenuAll();
  }
  const visibleFields = computed(() =>
    ctx.module.value.fields.filter(
      (field) =>
        !(field.key === "password" && editing.value) &&
        !(
          ctx.module.value === modules.menu &&
          form.menuType === "F" &&
          [
            "path",
            "component",
            "routeName",
            "isFrame",
            "isCache",
            "query",
            "icon",
          ].includes(field.key)
        ),
    ),
  );

  async function loadOptions() {
    if (isDemoMode) return;
    try {
      if (["user", "dept"].includes(ctx.moduleKey())) {
        const result = await api<AdminRow[]>("/system/dept/list");
        deptOptions.value = result.data || [];
        deptTree.value = makeTree(deptOptions.value, "deptId", "deptName");
      }
      if (ctx.moduleKey() === "menu") {
        const result = await api<AdminRow[]>("/system/menu/list");
        menuOptions.value = result.data || [];
      }
      if (ctx.moduleKey() === "role") {
        const result = await api<AdminRow[]>("/system/menu/treeselect");
        menuTree.value = result.data || [];
      }
      if (ctx.moduleKey() === "user") {
        const result = await api("/system/user/");
        roles.value = (result.roles as AdminRow[] | undefined) || [];
        posts.value = (result.posts as AdminRow[] | undefined) || [];
      }
    } catch (cause) {
      ctx.error.value = errorMessage(cause);
    }
  }
  function resetForm() {
    for (const key of Object.keys(form)) delete form[key];
    Object.assign(form, ctx.module.value.defaults || {});
    if (ctx.moduleKey() === "dept")
      form.parentId =
        deptOptions.value.find((item) => item.parentId === 0)?.deptId ||
        deptOptions.value[0]?.deptId;
    if (ctx.dictMode.value) form.dictType = ctx.selectedDict.value;
    if (ctx.moduleKey() === "user") {
      form.roleIds = [];
      form.postIds = [];
    }
    checkedMenuIds.value = [];
    menuCheckStrictly.value = false;
    menuExpanded.value = false;
    menuAll.value = false;
  }
  function add(parent?: AdminRow) {
    resetForm();
    editing.value = false;
    if (parent && ctx.module.value.tree)
      form.parentId = parent[ctx.module.value.id];
    dialog.value = true;
  }
  async function edit(row: AdminRow) {
    if (!ctx.can("query")) {
      ElMessage.warning("缺少查询详情权限");
      return;
    }
    resetForm();
    editing.value = true;
    try {
      const result = await api<AdminRow>(
        `${ctx.module.value.api}/${row[ctx.module.value.id]}`,
      );
      Object.assign(form, result.data || row);
      if (ctx.moduleKey() === "user") {
        form.roleIds = ((result.roleIds as (string | number)[]) || []).map(
          String,
        );
        form.postIds = ((result.postIds as (string | number)[]) || []).map(
          String,
        );
        delete form.password;
      }
      if (ctx.moduleKey() === "role") {
        menuCheckStrictly.value = Boolean(form.menuCheckStrictly);
        const menuResult = await api(
          `/system/menu/roleMenuTreeselect/${row.roleId}`,
        );
        menuTree.value = (menuResult.menus as AdminRow[]) || menuTree.value;
        checkedMenuIds.value =
          (menuResult.checkedKeys as (string | number)[]) || [];
      }
      dialog.value = true;
    } catch (cause) {
      ElMessage.error(errorMessage(cause));
    }
  }
  async function save() {
    for (const field of visibleFields.value.filter((item) => item.required)) {
      if (
        form[field.key] === "" ||
        form[field.key] === undefined ||
        form[field.key] === null
      ) {
        ElMessage.warning(`请填写${field.label}`);
        return;
      }
    }
    saving.value = true;
    try {
      const payload: AdminRow = { ...form };
      delete payload.children;
      delete payload.parentName;
      if (ctx.moduleKey() === "user" && editing.value) delete payload.password;
      if (ctx.dictMode.value) payload.dictType = ctx.selectedDict.value;
      if (ctx.moduleKey() === "role") {
        delete payload.dataScope;
        delete payload.deptCheckStrictly;
        delete payload.deptIds;
        payload.menuIds = menuTreeRef.value
          ? [...new Set([...menuTreeRef.value.getCheckedKeys(), ...menuTreeRef.value.getHalfCheckedKeys()])]
          : checkedMenuIds.value;
        payload.menuCheckStrictly = menuCheckStrictly.value;
      }
      await api(ctx.module.value.api, editing.value ? "PUT" : "POST", payload);
      ElMessage.success(editing.value ? "修改成功" : "新增成功");
      dialog.value = false;
      await ctx.load();
      if (["menu", "role", "dept"].includes(ctx.moduleKey())) {
        await loadOptions();
        await loadAccess(manifest);
      }
    } catch (cause) {
      ElMessage.error(errorMessage(cause));
    } finally {
      saving.value = false;
    }
  }
  async function remove(row: AdminRow) {
    try {
      await ElMessageBox.confirm(
        `确定删除「${row[ctx.module.value.fields.find((item) => item.required)?.key || ctx.module.value.id] || row[ctx.module.value.id]}」吗？`,
        "删除确认",
        { type: "warning" },
      );
      await api(
        `${ctx.module.value.api}/${row[ctx.module.value.id]}`,
        "DELETE",
      );
      ElMessage.success("删除成功");
      await ctx.load();
      if (["menu", "role", "dept"].includes(ctx.moduleKey())) {
        await loadOptions();
        await loadAccess(manifest);
      }
    } catch (cause) {
      if (!isCancelled(cause)) ElMessage.error(errorMessage(cause));
    }
  }
  return {
    saving,
    dialog,
    editing,
    form,
    deptOptions,
    menuOptions,
    roles,
    posts,
    menuTree,
    deptTree,
    menuCheckStrictly,
    menuExpanded,
    menuAll,
    setMenuExpanded,
    setMenuAll,
    setMenuCascade,
    syncMenuAll,
    syncRoleTrees,
    bindMenuTree,
    checkedMenuIds,
    visibleFields,
    loadOptions,
    add,
    edit,
    save,
    remove,
  };
}
