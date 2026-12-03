import { yesNo, field, type Module } from "../../../admin/module-schema";

export const configModule: Module = {
  title: "参数设置",
  description: "系统运行参数",
  api: "/system/config",
  id: "configId",
  permission: "system:config",
  columns: [
    "configName",
    "configKey",
    "configValue",
    "configType",
    "createTime",
  ],
  search: ["configName", "configKey"],
  defaults: { configType: "N" },
  fields: [
    field("configName", "参数名称", true),
    field("configKey", "参数键名", true),
    field("configValue", "参数键值", true, "textarea"),
    field("configType", "系统内置", false, "select", yesNo),
    field("remark", "备注", false, "textarea"),
  ],
};
