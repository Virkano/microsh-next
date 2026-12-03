import type { Module } from "./module-schema";
import { userModule } from "../views/system/user/module";
import { roleModule } from "../views/system/role/module";
import { menuModule } from "../views/system/menu/module";
import { deptModule } from "../views/system/dept/module";
import { postModule } from "../views/system/post/module";
import { dictModule } from "../views/system/dict/module";
import { dictDataModule } from "../views/system/dict/data-module";
import { configModule } from "../views/system/config/module";
import { noticeModule } from "../views/system/notice/module";
import { operlogModule } from "../views/system/log/operlog/module";
import { logininforModule } from "../views/system/log/logininfor/module";
import { onlineModule } from "../views/monitor/online/module";
import { jobModule } from "../views/monitor/job/module";

export type { Field, FieldKind, Module } from "./module-schema";
export const modules: Record<string, Module> = {
  user: userModule,
  role: roleModule,
  menu: menuModule,
  dept: deptModule,
  post: postModule,
  dict: dictModule,
  dictData: dictDataModule,
  config: configModule,
  notice: noticeModule,
  operlog: operlogModule,
  logininfor: logininforModule,
  online: onlineModule,
  job: jobModule,
};

export const labels: Record<string, string> = {
  userName: "用户账号",
  nickName: "昵称",
  deptName: "部门名称",
  phonenumber: "手机号",
  status: "状态",
  createTime: "创建时间",
  roleName: "角色名称",
  roleKey: "权限字符",
  roleSort: "排序",
  menuName: "菜单名称",
  icon: "图标",
  menuType: "类型",
  parentName: "上级",
  orderNum: "排序",
  path: "路由地址",
  component: "组件",
  perms: "权限字符",
  leader: "负责人",
  phone: "联系电话",
  postCode: "岗位编码",
  postName: "岗位名称",
  postSort: "排序",
  dictName: "字典名称",
  dictType: "字典类型",
  dictLabel: "字典标签",
  dictValue: "字典键值",
  dictSort: "排序",
  isDefault: "默认",
  configName: "参数名称",
  configKey: "参数键名",
  configValue: "参数键值",
  configType: "系统内置",
  noticeTitle: "标题",
  noticeType: "类型",
  createBy: "创建人",
  title: "标题",
  businessType: "操作类型",
  operName: "操作人",
  operIp: "IP",
  operTime: "操作时间",
  ipaddr: "IP",
  loginLocation: "位置",
  browser: "浏览器",
  loginTime: "登录时间",
  accessTime: "访问时间",
  msg: "提示消息",
  jobName: "任务名称",
  jobGroup: "分组",
  invokeTarget: "调用目标",
  cronExpression: "Cron",
  nextValidTime: "下次运行",
  updateTime: "更新时间",
};
