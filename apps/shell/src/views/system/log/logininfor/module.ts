import { type Module } from "../../../../admin/module-schema";

export const logininforModule: Module = {
  title: "登录日志",
  description: "查看用户登录记录",
  api: "/system/logininfor",
  id: "infoId",
  permission: "system:logininfor",
  columns: ["userName", "ipaddr", "msg", "status", "accessTime"],
  search: ["userName", "ipaddr", "status"],
  readonly: true,
  fields: [],
};
