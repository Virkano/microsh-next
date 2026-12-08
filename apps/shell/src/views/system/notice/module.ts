import { dictField, field, type Module } from '@/composables/crud/schema'

export const noticeModule: Module = {
  title: '通知公告',
  description: '发布和管理站内通知',
  api: '/system/notice',
  id: 'noticeId',
  permission: 'system:notice',
  table: { sort: ['noticeTitle'] },
  columns: ['noticeTitle', 'noticeType', 'status', 'createBy', 'createTime'],
  search: ['noticeTitle', 'noticeType'],
  defaults: { noticeType: '1', status: '0' },
  fields: [
    field('noticeTitle', '公告标题', true),
    dictField('noticeType', '公告类型', 'sys_notice_type'),
    field('noticeContent', '公告内容', true, 'textarea'),
    dictField('status', '状态', 'sys_notice_status'),
    field('remark', '备注', false, 'textarea')
  ]
}
