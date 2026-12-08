import { api, query } from '../client'
import type { AdminRow } from '@/composables/crud/tree'

export const runScheduledJob = (jobId: unknown, jobGroup: unknown) =>
  api('/schedule/job/run', 'PUT', { jobId, jobGroup })

export const listJobLogs = (jobName: unknown, jobGroup: unknown) =>
  api<AdminRow>(`/schedule/job/log/list${query({ jobName, jobGroup, pageNum: 1, pageSize: 50 })}`)
