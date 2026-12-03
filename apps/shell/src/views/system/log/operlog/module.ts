import { type Module } from "../../../../admin/module-schema";

export const operlogModule: Module = {
  title: "操作日志",
  description: "查看系统操作审计记录",
  api: "/system/operlog",
  id: "operId",
  permission: "system:operlog",
  columns: [
    "title",
    "businessType",
    "operName",
    "operIp",
    "status",
    "operTime",
  ],
  search: ["title", "operName", "status"],
  readonly: true,
  fields: [],
};
