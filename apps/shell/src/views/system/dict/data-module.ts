import {
  yesNo,
  status,
  field,
  type Module,
} from "../../../admin/module-schema";

export const dictDataModule: Module = {
  title: "字典数据",
  description: "维护所选字典类型的选项",
  api: "/system/dict/data",
  id: "dictCode",
  permission: "system:dict",
  columns: [
    "dictLabel",
    "dictValue",
    "dictSort",
    "isDefault",
    "status",
    "createTime",
  ],
  search: ["dictLabel", "status"],
  defaults: { dictSort: 1, isDefault: "N", status: "0" },
  fields: [
    field("dictType", "字典类型", true),
    field("dictLabel", "字典标签", true),
    field("dictValue", "字典键值", true),
    field("dictSort", "显示顺序", false, "number"),
    field("isDefault", "默认选项", false, "select", yesNo),
    field("status", "状态", false, "select", status),
    field("cssClass", "样式类"),
    field("listClass", "回显样式", false, "select", [
      { label: "默认", value: "default" },
      { label: "主要", value: "primary" },
      { label: "成功", value: "success" },
      { label: "提示", value: "info" },
      { label: "警告", value: "warning" },
      { label: "危险", value: "danger" },
    ]),
    field("remark", "备注", false, "textarea"),
  ],
};
