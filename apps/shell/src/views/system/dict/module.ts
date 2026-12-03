import { status, field, type Module } from "../../../admin/module-schema";

export const dictModule: Module = {
  title: "字典管理",
  description: "字典类型和字典数据",
  api: "/system/dict/type",
  id: "dictId",
  permission: "system:dict",
  columns: ["dictName", "dictType", "status", "createTime"],
  search: ["dictName", "dictType", "status"],
  defaults: { status: "0" },
  fields: [
    field("dictName", "字典名称", true),
    field("dictType", "字典类型", true),
    field("status", "状态", false, "select", status),
    field("remark", "备注", false, "textarea"),
  ],
};
