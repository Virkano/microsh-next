export type FieldKind =
  | 'text'
  | 'number'
  | 'select'
  | 'textarea'
  | 'password'
  | 'dept'
  | 'roles'
  | 'posts'
  | 'parentMenu'
  | 'parentDept'
export interface Field {
  key: string
  label: string
  kind?: FieldKind
  required?: boolean
  options?: { label: string; value: string | number }[]
  /** 若依字典类型；有值时选项从接口加载。 */
  dictType?: string
  createOnly?: boolean
}
export interface Module {
  title: string
  description: string
  api: string
  id: string
  permission: string
  columns: string[]
  fields: Field[]
  search: string[]
  defaults?: Record<string, unknown>
  tree?: boolean
  readonly?: boolean
  route?: string
  /** 页面表格的差异配置由对应模块持有，通用表格不判断模块名称。 */
  table?: {
    sort?: string[]
    treeLabel?: string
    hiddenColumns?: string[]
    clientPagination?: boolean
    forceActions?: boolean
    disableBulkRemove?: boolean
    initialExpandAll?: boolean
    operationWidth?: number
  }
}
export const field = (
  key: string,
  label: string,
  required = false,
  kind: FieldKind = 'text',
  options?: Field['options']
): Field => ({ key, label, required, kind, options })

export const dictField = (
  key: string,
  label: string,
  dictType: string,
  required = false
): Field => ({
  key,
  label,
  kind: 'select',
  required,
  dictType
})

export const labels: Record<string, string> = {
  userName: '用户账号',
  nickName: '昵称',
  deptName: '部门名称',
  phonenumber: '手机号',
  status: '状态',
  createTime: '创建时间',
  roleName: '角色名称',
  roleKey: '权限字符',
  roleSort: '排序',
  menuName: '菜单名称',
  icon: '图标',
  menuType: '类型',
  parentName: '上级',
  orderNum: '排序',
  path: '路由地址',
  component: '组件',
  perms: '权限字符',
  leader: '负责人',
  phone: '联系电话',
  postCode: '岗位编码',
  postName: '岗位名称',
  postSort: '排序',
  dictName: '字典名称',
  dictType: '字典类型',
  dictLabel: '字典标签',
  dictValue: '字典键值',
  dictSort: '排序',
  isDefault: '默认',
  configName: '参数名称',
  configKey: '参数键名',
  configValue: '参数键值',
  configType: '系统内置',
  noticeTitle: '标题',
  noticeType: '类型',
  createBy: '创建人',
  title: '标题',
  businessType: '操作类型',
  operName: '操作人',
  operIp: 'IP',
  operTime: '操作时间',
  ipaddr: 'IP',
  loginLocation: '位置',
  browser: '浏览器',
  loginTime: '登录时间',
  accessTime: '访问时间',
  msg: '提示消息',
  jobName: '任务名称',
  jobGroup: '分组',
  invokeTarget: '调用目标',
  cronExpression: 'Cron',
  nextValidTime: '下次运行',
  updateTime: '更新时间'
}
