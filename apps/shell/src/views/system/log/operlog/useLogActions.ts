import { ElMessage, ElMessageBox } from "@microsh/ui";
import { api } from "../../../../admin/api";
import { errorMessage, isCancelled } from "../../../../admin/errors";

export async function cleanLogs(apiBase: string, load: () => Promise<void>) {
  try {
    await ElMessageBox.confirm(
      "确定清空当前类型的全部日志吗？此操作无法撤销。",
      "清空日志",
      { type: "warning" },
    );
    await api(`${apiBase}/clean`, "DELETE");
    ElMessage.success("日志已清空");
    await load();
  } catch (cause) {
    if (!isCancelled(cause)) ElMessage.error(errorMessage(cause));
  }
}
