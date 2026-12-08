import { ref } from 'vue'
import { ElMessage, ElMessageBox } from '@microsh/ui'
import { listJobLogs, runScheduledJob } from '@/api/monitor/job'
import { errorMessage, isCancelled } from '@/composables/crud/errors'
import type { AdminRow } from '@/composables/crud/tree'

export function useJobActions() {
  const jobLogDialog = ref(false)
  const jobLogs = ref<AdminRow[]>([])
  async function runJob(row: AdminRow) {
    try {
      await ElMessageBox.confirm(`立即运行任务「${row.jobName}」？`, '运行确认')
      await runScheduledJob(row.jobId, row.jobGroup)
      ElMessage.success('任务已触发')
    } catch (cause) {
      if (!isCancelled(cause)) ElMessage.error(errorMessage(cause))
    }
  }
  async function showJobLogs(row: AdminRow) {
    try {
      const result = await listJobLogs(row.jobName, row.jobGroup)
      jobLogs.value = result.rows || []
      jobLogDialog.value = true
    } catch (cause) {
      ElMessage.error(errorMessage(cause))
    }
  }
  return { jobLogDialog, jobLogs, runJob, showJobLogs }
}
