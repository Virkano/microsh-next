import { status, field, type Module } from "../../../admin/module-schema";

export const postModule: Module = {
  title: "岗位管理",
  description: "岗位编码、名称和状态",
  api: "/system/post",
  id: "postId",
  permission: "system:post",
  columns: ["postCode", "postName", "postSort", "status", "createTime"],
  search: ["postCode", "postName", "status"],
  defaults: { postSort: 1, status: "0" },
  fields: [
    field("postCode", "岗位编码", true),
    field("postName", "岗位名称", true),
    field("postSort", "显示顺序", true, "number"),
    field("status", "状态", false, "select", status),
    field("remark", "备注", false, "textarea"),
  ],
};
