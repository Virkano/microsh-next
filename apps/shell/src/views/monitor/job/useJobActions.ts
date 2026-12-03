import { ref } from "vue";
import { ElMessage, ElMessageBox } from "@microsh/ui";
import { api, query } from "../../../admin/api";
import { errorMessage, isCancelled } from "../../../admin/errors";
import type { AdminRow } from "../../../admin/tree";

export function useJobActions() {
  const jobLogDialog = ref(false);
  const jobLogs = ref<AdminRow[]>([]);
  async function runJob(row: AdminRow) {
    try {
      await ElMessageBox.confirm(
        `立即运行任务「${row.jobName}」？`,
        "运行确认",
      );
      await api("/schedule/job/run", "PUT", {
        jobId: row.jobId,
        jobGroup: row.jobGroup,
      });
      ElMessage.success("任务已触发");
    } catch (cause) {
      if (!isCancelled(cause)) ElMessage.error(errorMessage(cause));
    }
  }
  async function showJobLogs(row: AdminRow) {
    try {
      const result = await api<AdminRow>(
        `/schedule/job/log/list${query({ jobName: row.jobName, jobGroup: row.jobGroup, pageNum: 1, pageSize: 50 })}`,
      );
      jobLogs.value = result.rows || [];
      jobLogDialog.value = true;
    } catch (cause) {
      ElMessage.error(errorMessage(cause));
    }
  }
  return { jobLogDialog, jobLogs, runJob, showJobLogs };
}
