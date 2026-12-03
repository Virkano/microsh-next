import { type Module } from "../../../admin/module-schema";

export const onlineModule: Module = {
  title: "在线用户",
  description: "当前在线会话",
  api: "/system/online",
  id: "tokenId",
  permission: "monitor:online",
  columns: ["userName", "ipaddr", "loginLocation", "browser", "loginTime"],
  search: ["userName", "ipaddr"],
  readonly: true,
  fields: [],
};
