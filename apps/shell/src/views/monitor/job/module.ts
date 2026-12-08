import { dictField, field, type Module } from '@/composables/crud/schema'

export const jobModule: Module = {
  title: '定时任务',
  description: '任务调度、运行状态和日志',
  api: '/schedule/job',
  id: 'jobId',
  permission: 'monitor:job',
  table: { sort: ['jobName'] },
  columns: ['jobName', 'jobGroup', 'invokeTarget', 'cronExpression', 'status', 'nextValidTime'],
  search: ['jobName', 'jobGroup', 'status'],
  defaults: {
    jobGroup: 'DEFAULT',
    misfirePolicy: '3',
    concurrent: '1',
    status: '0'
  },
  fields: [
    field('jobName', '任务名称', true),
    dictField('jobGroup', '任务分组', 'sys_job_group', true),
    field('invokeTarget', '调用目标', true),
    field('cronExpression', 'Cron 表达式', true),
    field('misfirePolicy', '错过执行', false, 'select', [
      { label: '默认', value: '1' },
      { label: '立即触发', value: '2' },
      { label: '触发一次', value: '3' },
      { label: '不触发', value: '4' }
    ]),
    field('concurrent', '并发执行', false, 'select', [
      { label: '允许', value: '0' },
      { label: '禁止', value: '1' }
    ]),
    dictField('status', '状态', 'sys_job_status')
  ]
}
