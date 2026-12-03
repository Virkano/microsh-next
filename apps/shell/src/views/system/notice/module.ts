import { status, field, type Module } from "../../../admin/module-schema";

export const noticeModule: Module = {
  title: "通知公告",
  description: "发布和管理站内通知",
  api: "/system/notice",
  id: "noticeId",
  permission: "system:notice",
  columns: ["noticeTitle", "noticeType", "status", "createBy", "createTime"],
  search: ["noticeTitle", "noticeType"],
  defaults: { noticeType: "1", status: "0" },
  fields: [
    field("noticeTitle", "公告标题", true),
    field("noticeType", "公告类型", false, "select", [
      { label: "通知", value: "1" },
      { label: "公告", value: "2" },
    ]),
    field("noticeContent", "公告内容", true, "textarea"),
    field("status", "状态", false, "select", status),
    field("remark", "备注", false, "textarea"),
  ],
};
