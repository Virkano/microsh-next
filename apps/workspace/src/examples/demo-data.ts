import type { ArtTableColumn } from '@microsh/ui'

/** 功能示例只用本地样本数据；真实页面由业务应用替换请求。 */
export interface DemoEmployee extends Record<string, unknown> {
  id: number
  name: string
  department: string
  role: string
  status: string
}
export const employees: DemoEmployee[] = [
  {
    id: 1,
    name: '林可',
    department: '研发部',
    role: '前端工程师',
    status: '在职'
  },
  {
    id: 2,
    name: '周文',
    department: '研发部',
    role: '后端工程师',
    status: '在职'
  },
  {
    id: 3,
    name: '陈悦',
    department: '设计部',
    role: '产品设计师',
    status: '在职'
  },
  {
    id: 4,
    name: '刘洋',
    department: '运营部',
    role: '运营专员',
    status: '休假'
  },
  {
    id: 5,
    name: '赵禾',
    department: '设计部',
    role: '交互设计师',
    status: '在职'
  },
  {
    id: 6,
    name: '王琳',
    department: '运营部',
    role: '内容运营',
    status: '在职'
  },
  {
    id: 7,
    name: '孙明',
    department: '研发部',
    role: '测试工程师',
    status: '休假'
  }
]
export const employeeColumns: ArtTableColumn[] = [
  { prop: 'id', label: '编号', width: 90 },
  { prop: 'name', label: '姓名', minWidth: 120 },
  { prop: 'department', label: '部门', minWidth: 130 },
  { prop: 'role', label: '岗位', minWidth: 150 },
  { prop: 'status', label: '状态', width: 100 }
]
