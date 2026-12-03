<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { hasPermission, normalizeMenuIcon } from "@microsh/access";
import {
  ArtButtonMore,
  ArtButtonTable,
  ArtIcon,
  ArtPageCard,
  ArtSearchBar,
  ArtTable,
  ArtTableHeader,
  ElButton,
  ElInput,
  ElTag,
  ElTree,
} from "@microsh/ui";
import { modules, type Module } from "../modules";
import { filterTree, type AdminRow } from "../tree";
import { useAdminTable } from "../useAdminTable";
import { useAdminEditor } from "../useAdminEditor";
import { useAdminActions } from "../useAdminActions";
import { currentAccess } from "../../session";
import AdminEditorDialog from "./AdminEditorDialog.vue";
import AdminActionDialogs from "./AdminActionDialogs.vue";

const props = defineProps<{ moduleKey: string }>();
const route = useRoute();
const router = useRouter();
const selectedDict = ref(
  props.moduleKey === "dict" && typeof route.query.dictType === "string"
    ? route.query.dictType
    : "",
);
const selectedDictName = ref(
  props.moduleKey === "dict" && typeof route.query.dictName === "string"
    ? route.query.dictName
    : selectedDict.value,
);
const dictMode = ref(Boolean(selectedDict.value));
const module = computed<Module>(
  () =>
    (modules[dictMode.value ? "dictData" : props.moduleKey] || modules.user)!,
);
const selectedDeptId = ref<number | null>(null);
const selectedDeptName = ref("");
const deptFilter = ref("");
const moduleKey = () => props.moduleKey;
const can = (action: string) =>
  hasPermission(currentAccess.value, `${module.value.permission}:${action}`);
const {
  searchForm,
  showSearchBar,
  tableOptions,
  columnChecks,
  selectedRows,
  expandAll,
  activeModuleKey,
  canBulkRemove,
  searchItems,
  tableRows,
  treeFilterActive,
  table,
  loading,
  error,
  pagination,
  textValue,
  paramsForSearch,
  handleSearch,
  handleSort,
  resetSearch,
  bulkRemove,
  load,
  toggleTree,
} = useAdminTable({
  moduleKey,
  module,
  dictMode,
  selectedDict,
  selectedDeptId,
  can,
});
const editor = useAdminEditor({
  moduleKey,
  module,
  dictMode,
  selectedDict,
  can,
  load,
  error,
});
const { deptTree, loadOptions, add, edit, remove } = editor;
const actions = useAdminActions({ moduleKey, module, can, load });
const { moreActions, onMore, refreshCache, cleanLogs } = actions;
const filteredDeptTree = computed(() => {
  const term = deptFilter.value.trim().toLowerCase();
  return term
    ? filterTree(deptTree.value, (node) =>
        String(node.label || "")
          .toLowerCase()
          .includes(term),
      )
    : deptTree.value;
});
function selectDept(node: AdminRow) {
  selectedDeptId.value = Number(node.deptId);
  selectedDeptName.value = String(node.deptName);
  void table.search(paramsForSearch(searchForm.value));
}
function clearDept() {
  selectedDeptId.value = null;
  selectedDeptName.value = "";
  void table.search(paramsForSearch(searchForm.value));
}
function showDict(row: AdminRow) {
  void router.push({
    path: route.path,
    query: {
      dictType: String(row.dictType),
      dictName: String(row.dictName || row.dictType),
    },
  });
}
function leaveDict() {
  void router.push({ path: route.path });
}
watch(
  () => props.moduleKey,
  () => {
    selectedDict.value =
      props.moduleKey === "dict" && typeof route.query.dictType === "string"
        ? route.query.dictType
        : "";
    selectedDictName.value =
      props.moduleKey === "dict" && typeof route.query.dictName === "string"
        ? route.query.dictName
        : selectedDict.value;
    dictMode.value = Boolean(selectedDict.value);
    expandAll.value = props.moduleKey === "dept";
    selectedDeptId.value = null;
    selectedDeptName.value = "";
    resetSearch();
    void loadOptions();
  },
);
watch(
  () => route.query.dictType,
  (value) => {
    if (props.moduleKey !== "dict") return;
    const type = typeof value === "string" ? value : "";
    if (type === selectedDict.value && dictMode.value === Boolean(type)) return;
    selectedDict.value = type;
    selectedDictName.value =
      typeof route.query.dictName === "string" ? route.query.dictName : type;
    dictMode.value = Boolean(type);
    searchForm.value = {};
    void table.reset();
  },
);
onMounted(() => {
  void loadOptions();
  void load();
});
</script>

<template>
  <div
    class="admin-page"
    :class="{ 'admin-page--with-dept': props.moduleKey === 'user' }"
  >
    <aside
      v-if="props.moduleKey === 'user'"
      class="admin-dept-panel art-card-xs"
    >
      <div class="admin-dept-panel__heading">
        <strong>部门结构</strong
        ><ElButton
          v-if="selectedDeptId !== null"
          link
          type="primary"
          @click="clearDept"
          >清除</ElButton
        >
      </div>
      <ElInput
        v-model="deptFilter"
        placeholder="搜索部门"
        clearable
        class="admin-dept-panel__search"
      />
      <ElTree
        :data="filteredDeptTree"
        node-key="id"
        default-expand-all
        highlight-current
        :props="{ label: 'label', children: 'children' }"
        @node-click="selectDept"
      />
    </aside>
    <div class="admin-page__content">
      <ArtSearchBar
        :key="`${props.moduleKey}:${dictMode}`"
        v-show="showSearchBar"
        v-model="searchForm"
        :items="searchItems"
        :loading="loading"
        :span="props.moduleKey === 'user' ? 12 : 6"
        :collapsed-count="props.moduleKey === 'user' ? 3 : undefined"
        @search="handleSearch"
        @reset="resetSearch"
      />
      <ArtPageCard
        :title="module.title + (dictMode ? ` · ${selectedDictName}` : '')"
        :description="module.description"
        class="art-table-card"
      >
        <p v-if="error" class="admin-error" role="alert">{{ error }}</p>
        <ArtTableHeader
          v-model:columns="columnChecks"
          v-model:options="tableOptions"
          v-model:show-search-bar="showSearchBar"
          :storage-key="`admin-list-v3:${activeModuleKey}`"
          :loading="loading"
          @refresh="load"
        >
          <template #left>
            <ElButton v-if="dictMode" @click="leaveDict">返回字典类型</ElButton>
            <ElTag v-if="dictMode" class="admin-dict-type" effect="plain">{{
              selectedDict
            }}</ElTag>
            <ElButton
              v-if="
                ['operlog', 'logininfor'].includes(props.moduleKey) &&
                can('remove')
              "
              @click="cleanLogs"
              >清空日志</ElButton
            >
            <ElButton
              v-if="
                ['dict', 'config'].includes(props.moduleKey) &&
                !dictMode &&
                can('remove')
              "
              @click="refreshCache"
              >刷新缓存</ElButton
            >
            <ElButton
              v-if="!module.readonly && can('add')"
              type="primary"
              @click="add()"
              >新增{{
                dictMode
                  ? "字典数据"
                  : props.moduleKey === "dict"
                    ? "字典类型"
                    : module.title.replace("管理", "")
              }}</ElButton
            >
            <ElButton
              v-if="module.tree && !treeFilterActive"
              @click="toggleTree"
              >{{ expandAll ? "收起" : "展开" }}全部</ElButton
            >
            <ElButton
              v-if="canBulkRemove && selectedRows.length"
              type="danger"
              plain
              @click="bulkRemove"
              >批量删除 ({{ selectedRows.length }})</ElButton
            >
            <ElTag v-if="selectedDeptName" closable @close="clearDept">{{
              selectedDeptName
            }}</ElTag>
          </template>
        </ArtTableHeader>
        <ArtTable
          :key="`${props.moduleKey}:${dictMode}:${expandAll}:${treeFilterActive}`"
          :data="tableRows"
          :columns="columnChecks"
          :loading="loading"
          :pagination="module.tree ? undefined : pagination"
          :row-key="module.id"
          :default-expand-all="expandAll || treeFilterActive"
          :tree-props="{ children: 'children' }"
          :options="tableOptions"
          @pagination:current-change="table.setPage"
          @pagination:size-change="table.setSize"
          @sort-change="handleSort"
          @selection-change="selectedRows = $event"
        >
          <template v-for="key in module.columns" :key="key" #[key]="{ row }">
            <span v-if="key === 'icon'" class="admin-menu-icon"
              ><template
                v-if="row.icon && row.icon !== '#' && row.menuType !== 'F'"
                ><ArtIcon
                  :name="normalizeMenuIcon(String(row.icon))"
                /><small>{{ row.icon }}</small></template
              ><span v-else class="admin-muted">—</span></span
            >
            <button
              v-else-if="
                key === 'dictType' && props.moduleKey === 'dict' && !dictMode
              "
              type="button"
              class="admin-text-link"
              :aria-label="`查看${row.dictName}的数据`"
              @click="showDict(row)"
            >
              {{ row.dictType }}
            </button>
            <ElTag
              v-else-if="key === 'dictLabel' && dictMode"
              :type="
                ['success', 'info', 'warning', 'danger'].includes(
                  String(row.listClass),
                )
                  ? (row.listClass as 'success' | 'info' | 'warning' | 'danger')
                  : undefined
              "
              size="small"
              effect="plain"
              >{{ textValue(row, key) }}</ElTag
            >
            <ElTag
              v-else-if="key === 'status'"
              :type="row.status === '0' ? 'success' : 'danger'"
              size="small"
              >{{ textValue(row, key) }}</ElTag
            >
            <ElTag
              v-else-if="key === 'menuType'"
              :type="
                row.menuType === 'M'
                  ? 'primary'
                  : row.menuType === 'C'
                    ? 'success'
                    : 'warning'
              "
              effect="plain"
              size="small"
              >{{ textValue(row, key) }}</ElTag
            >
            <ElTag
              v-else-if="key === 'isDefault'"
              :type="row.isDefault === 'Y' ? 'primary' : 'info'"
              effect="plain"
              size="small"
              >{{ textValue(row, key) }}</ElTag
            >
            <span v-else>{{ textValue(row, key) }}</span>
          </template>
          <template #operation="{ row }">
            <div class="admin-row-actions">
              <ArtButtonTable
                v-if="props.moduleKey === 'dict' && !dictMode"
                type="view"
                label="字典数据项"
                @click="showDict(row)"
              />
              <ArtButtonTable
                v-if="
                  module.tree &&
                  can('add') &&
                  (props.moduleKey !== 'menu' || row.menuType !== 'F')
                "
                type="add"
                label="新增下级"
                @click="add(row)"
              />
              <ArtButtonTable
                v-if="can('edit') && !module.readonly"
                type="edit"
                @click="edit(row)"
              />
              <ArtButtonTable
                v-if="can('remove') && props.moduleKey !== 'online'"
                type="delete"
                @click="remove(row)"
              />
              <ArtButtonMore
                :actions="moreActions(row)"
                @select="onMore($event, row)"
              />
            </div>
          </template>
        </ArtTable>
      </ArtPageCard>
    </div>
    <AdminEditorDialog
      :editor="editor"
      :module="module"
      :module-key="props.moduleKey"
      :dict-mode="dictMode"
    />
    <AdminActionDialogs :actions="actions" />
  </div>
</template>

<style scoped>
.admin-page {
  min-width: 0;
}
.admin-page--with-dept {
  display: grid;
  grid-template-columns: 230px minmax(0, 1fr);
  align-items: start;
  gap: 12px;
}
.admin-page__content {
  min-width: 0;
}
.admin-dept-panel {
  position: sticky;
  top: 110px;
  min-height: 460px;
  padding: 16px;
  background: var(--default-box-color);
  border: 1px solid var(--art-card-border);
  border-radius: calc(var(--custom-radius) / 2 + 2px);
}
.admin-dept-panel__heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
  font-size: 14px;
  color: var(--art-gray-900);
}
.admin-dept-panel__search {
  margin-bottom: 12px;
}
.admin-dept-panel :deep(.el-tree) {
  background: transparent;
}
.admin-dept-panel :deep(.el-tree-node__content) {
  height: 34px;
  border-radius: 6px;
}
.admin-error {
  padding: 12px 14px;
  margin: 0 0 12px;
  border-radius: 6px;
  color: #ad3838;
  background: #fff1f1;
}
.admin-row-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}
.admin-row-actions :deep(.el-button) {
  margin-left: 0;
}
@media (max-width: 1050px) {
  .admin-page--with-dept {
    grid-template-columns: 1fr;
  }
  .admin-dept-panel {
    position: static;
    min-height: 0;
  }
}
.admin-menu-icon {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--art-gray-700);
}
.admin-menu-icon .art-icon {
  font-size: 17px;
  flex: none;
}
.admin-menu-icon small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--art-gray-500);
  font-size: 11px;
}
.admin-muted {
  color: var(--art-gray-400);
}
.admin-text-link {
  padding: 0;
  border: 0;
  background: none;
  color: var(--theme-color);
  font: inherit;
  cursor: pointer;
  text-align: left;
}
.admin-text-link:hover {
  text-decoration: underline;
}
.admin-text-link:focus-visible {
  outline: 2px solid var(--theme-color);
  outline-offset: 3px;
  border-radius: 2px;
}
.admin-dict-type {
  max-width: 210px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.admin-page :deep(.el-table__body tr .el-table__cell) {
  height: 49px;
}
.admin-page :deep(.el-table__expand-icon) {
  color: var(--art-gray-500);
}
.admin-page :deep(.el-table__expand-icon:hover) {
  color: var(--theme-color);
}
</style>
