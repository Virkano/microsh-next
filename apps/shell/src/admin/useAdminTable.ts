import { computed, ref, watch, type ComputedRef, type Ref } from "vue";
import { defaultSystemSettings } from "@microsh/config";
import {
  ElMessage,
  ElMessageBox,
  useArtTable,
  type ArtSearchItem,
  type ArtTableColumn,
  type ArtTableOptions,
} from "@microsh/ui";
import { api, query } from "./api";
import { errorMessage, isCancelled } from "./errors";
import { labels, type Module } from "./modules";
import { filterTree, makeTree, type AdminRow } from "./tree";
import { isDemoMode } from "../session";

interface TableContext {
  moduleKey: () => string;
  module: ComputedRef<Module>;
  dictMode: Ref<boolean>;
  selectedDict: Ref<string>;
  selectedDeptId: Ref<number | null>;
  can: (action: string) => boolean;
}
const sortColumns: Record<string, Record<string, string>> = {
  role: { roleSort: "roleSort" },
  post: { postSort: "postSort" },
  dictData: { dictSort: "dictSort" },
  config: { configKey: "configKey" },
  notice: { noticeTitle: "noticeTitle" },
  operlog: { operTime: "operTime" },
  logininfor: { accessTime: "accessTime" },
  job: { jobName: "jobName" },
};
const columnWidths: Record<string, Partial<ArtTableColumn>> = {
  menuName: { minWidth: 210 },
  deptName: { minWidth: 200 },
  dictName: { minWidth: 150 },
  dictType: { minWidth: 190 },
  icon: { width: 95 },
  menuType: { width: 75, align: "center" },
  orderNum: { width: 65, align: "center" },
  parentName: { minWidth: 130 },
  path: { minWidth: 125 },
  component: { minWidth: 180 },
  perms: { minWidth: 140 },
  status: { width: 80, align: "center" },
  isDefault: { width: 85, align: "center" },
  createTime: { width: 178 },
  updateTime: { width: 178 },
  accessTime: { width: 178 },
  operTime: { width: 178 },
  dictSort: { width: 80, align: "center" },
  roleSort: { width: 80, align: "center" },
  postSort: { width: 80, align: "center" },
  dictLabel: { minWidth: 150 },
  dictValue: { minWidth: 140 },
  configValue: { minWidth: 190 },
};
const columnLabel = (key: string) => labels[key] || key;

export function useAdminTable(ctx: TableContext) {
  const searchForm = ref<Record<string, unknown>>({});
  const showSearchBar = ref(defaultSystemSettings.display.showListSearch);
  const tableOptions = ref<ArtTableOptions>({
    size: defaultSystemSettings.table.size,
    stripe: defaultSystemSettings.table.stripe,
    border: defaultSystemSettings.table.border,
    headerBackground: defaultSystemSettings.table.headerBackground,
  });
  const columnChecks = ref<ArtTableColumn[]>([]);
  const selectedRows = ref<AdminRow[]>([]);
  const expandAll = ref(ctx.moduleKey() === "dept");
  const activeModuleKey = computed(() =>
    ctx.dictMode.value ? "dictData" : ctx.moduleKey(),
  );
  const hasActions = computed(
    () =>
      !ctx.module.value.readonly ||
      ctx.can("remove") ||
      ctx.moduleKey() === "online",
  );
  const canBulkRemove = computed(
    () =>
      !ctx.module.value.tree &&
      ctx.moduleKey() !== "online" &&
      ctx.can("remove"),
  );
  const searchItems = computed<ArtSearchItem[]>(() => {
    const items: ArtSearchItem[] = ctx.module.value.search.map((key) => {
      const field = ctx.module.value.fields.find((item) => item.key === key);
      return {
        key,
        label: columnLabel(key),
        type: field?.kind === "select" ? "select" : "input",
        options: field?.options,
        props: {
          placeholder: `${field?.kind === "select" ? "请选择" : "请输入"}${columnLabel(key)}`,
          clearable: true,
        },
      };
    });
    if (
      !ctx.module.value.tree &&
      ctx.module.value.columns.includes("createTime")
    )
      items.push({
        key: "createdRange",
        label: "创建时间",
        type: "daterange",
        props: {
          startPlaceholder: "开始日期",
          endPlaceholder: "结束日期",
          rangeSeparator: "至",
        },
      });
    return items;
  });
  const table = useArtTable<AdminRow>({
    immediate: false,
    pageSize: defaultSystemSettings.table.pageSize,
    fetch: async (params) => {
      if (isDemoMode)
        throw new Error(
          "管理页面需要连接 RuoYi-Cloud。请使用 VITE_AUTH_MODE=ruoyi 启动主应用。",
        );
      const request: Record<string, unknown> = { ...params };
      if (ctx.module.value.tree) {
        delete request.pageNum;
        delete request.pageSize;
        delete request.menuName;
        delete request.deptName;
        delete request.status;
      }
      if (ctx.dictMode.value) request.dictType = ctx.selectedDict.value;
      if (ctx.moduleKey() === "user" && ctx.selectedDeptId.value !== null)
        request.deptId = ctx.selectedDeptId.value;
      const result = await api<AdminRow>(
        `${ctx.module.value.api}/list${query(request)}`,
      );
      const raw = Array.isArray(result.rows)
        ? result.rows
        : Array.isArray(result.data)
          ? result.data
          : [];
      const lookup = new Map(
        raw.map((item) => [String(item[ctx.module.value.id]), item]),
      );
      const mapped = raw.map((item) => ({
        ...item,
        parentName:
          item.parentName ||
          lookup.get(String(item.parentId))?.[
            ctx.moduleKey() === "menu" ? "menuName" : "deptName"
          ] ||
          "—",
      }));
      const data =
        ctx.moduleKey() === "online"
          ? mapped.slice(
              (params.pageNum - 1) * params.pageSize,
              params.pageNum * params.pageSize,
            )
          : mapped;
      return {
        rows: data,
        total:
          ctx.moduleKey() === "online"
            ? mapped.length
            : typeof result.total === "number"
              ? result.total
              : data.length,
      };
    },
  });
  const { data: rows, loading, error, pagination } = table;
  const treeFilterActive = computed(
    () =>
      ctx.module.value.tree &&
      Boolean(
        String(
          table.filters.value[
            ctx.moduleKey() === "menu" ? "menuName" : "deptName"
          ] || "",
        ).trim() ||
          (table.filters.value.status !== undefined &&
            table.filters.value.status !== ""),
      ),
  );
  const tableRows = computed(() => {
    if (!ctx.module.value.tree) return rows.value;
    const nameKey = ctx.moduleKey() === "menu" ? "menuName" : "deptName";
    const nodes = makeTree(rows.value, ctx.module.value.id, nameKey);
    if (!treeFilterActive.value) return nodes;
    const term = String(table.filters.value[nameKey] || "")
      .trim()
      .toLowerCase();
    const status = table.filters.value.status;
    return filterTree(
      nodes,
      (item) =>
        (!term ||
          String(item[nameKey] || "")
            .toLowerCase()
            .includes(term)) &&
        (status === undefined || status === "" || item.status === status),
    );
  });
  watch(rows, () => {
    selectedRows.value = [];
  });
  watch(
    ctx.module,
    () => {
      const treeName = ctx.moduleKey() === "menu" ? "menuName" : "deptName";
      columnChecks.value = [
        ...(canBulkRemove.value
          ? [
              {
                type: "selection" as const,
                label: "多选",
                width: 48,
                fixed: "left" as const,
                disabled: true,
              },
            ]
          : []),
        ...(!ctx.module.value.tree
          ? [{ type: "globalIndex" as const, label: "#", width: 54 }]
          : []),
        ...ctx.module.value.columns.map((key) => ({
          prop: key,
          label: columnLabel(key),
          minWidth: 120,
          ...columnWidths[key],
          ...(ctx.module.value.tree && key === treeName
            ? { fixed: "left" as const, disabled: true }
            : {}),
          visible: ctx.module.value.tree
            ? key !== "parentName" && key !== "component"
            : ctx.moduleKey() !== "user" ||
              (key !== "phonenumber" && key !== "createTime"),
          sortable: Boolean(sortColumns[activeModuleKey.value]?.[key])
            ? ("custom" as const)
            : false,
          showOverflowTooltip: true,
        })),
        ...(hasActions.value
          ? [
              {
                prop: "operation",
                label: "操作",
                width:
                  (ctx.moduleKey() === "dict" && !ctx.dictMode.value) ||
                  ctx.module.value.tree
                    ? 132
                    : 112,
                fixed: "right" as const,
                disabled: true,
              },
            ]
          : []),
      ];
    },
    { immediate: true },
  );

  function textValue(row: AdminRow, key: string): string {
    if (key === "deptName")
      return String(
        (row.dept as AdminRow | undefined)?.deptName || row.deptName || "—",
      );
    const value = row[key];
    if (value === undefined || value === null || value === "") return "—";
    if (key === "status")
      return ["logininfor", "operlog"].includes(ctx.moduleKey())
        ? String(value) === "0"
          ? "成功"
          : "失败"
        : String(value) === "0"
          ? "正常"
          : "停用";
    if (key === "menuType")
      return value === "M"
        ? "目录"
        : value === "C"
          ? "菜单"
          : value === "F"
            ? "按钮"
            : String(value);
    if (key === "noticeType") return value === "1" ? "通知" : "公告";
    if (key === "isDefault") return value === "Y" ? "是" : "否";
    if (key === "configType") return value === "Y" ? "是" : "否";
    if (key === "businessType")
      return (
        (
          {
            "0": "其他",
            "1": "新增",
            "2": "修改",
            "3": "删除",
            "4": "授权",
            "5": "导出",
            "6": "导入",
            "7": "强退",
            "8": "生成代码",
            "9": "清空数据",
          } as Record<string, string>
        )[String(value)] || String(value)
      );
    return (
      ctx.module.value.fields
        .find((field) => field.key === key)
        ?.options?.find((item) => String(item.value) === String(value))
        ?.label || String(value)
    );
  }
  function paramsForSearch(
    values: Record<string, unknown>,
  ): Record<string, unknown> {
    const params = { ...values };
    const range = params.createdRange;
    delete params.createdRange;
    if (Array.isArray(range) && range.length === 2) {
      params["params[beginTime]"] = range[0];
      params["params[endTime]"] = `${range[1]} 23:59:59`;
    }
    return params;
  }
  function handleSearch(values: Record<string, unknown>) {
    void table.search(paramsForSearch(values));
  }
  function handleSort(value: {
    prop: string;
    order: "ascending" | "descending" | null;
  }) {
    const field = sortColumns[activeModuleKey.value]?.[value.prop];
    if (field) void table.setSort({ prop: field, order: value.order });
  }
  function resetSearch() {
    searchForm.value = {};
    void table.reset();
  }
  async function bulkRemove() {
    const ids = selectedRows.value
      .map((row) => row[ctx.module.value.id])
      .filter((value) => value !== undefined);
    if (!ids.length) return;
    try {
      await ElMessageBox.confirm(
        `确定删除选中的 ${ids.length} 条记录吗？`,
        "批量删除",
        { type: "warning" },
      );
      await api(`${ctx.module.value.api}/${ids.join(",")}`, "DELETE");
      selectedRows.value = [];
      ElMessage.success("批量删除成功");
      await table.load();
    } catch (cause) {
      if (!isCancelled(cause)) ElMessage.error(errorMessage(cause));
    }
  }
  return {
    searchForm,
    showSearchBar,
    tableOptions,
    columnChecks,
    selectedRows,
    expandAll,
    activeModuleKey,
    hasActions,
    canBulkRemove,
    searchItems,
    tableRows,
    treeFilterActive,
    table,
    rows,
    loading,
    error,
    pagination,
    textValue,
    paramsForSearch,
    handleSearch,
    handleSort,
    resetSearch,
    bulkRemove,
    load: table.load,
    toggleTree: () => {
      expandAll.value = !expandAll.value;
    },
  };
}
