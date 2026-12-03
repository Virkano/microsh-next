import { ElMessage, ElMessageBox } from "@microsh/ui";
import { api } from "../../../admin/api";
import { errorMessage, isCancelled } from "../../../admin/errors";
import type { AdminRow } from "../../../admin/tree";

export async function forceLogout(row: AdminRow, load: () => Promise<void>) {
  try {
    await ElMessageBox.confirm(
      `确定强制退出用户「${row.userName}」吗？`,
      "强制下线",
      { type: "warning" },
    );
    await api(`/system/online/${row.tokenId}`, "DELETE");
    ElMessage.success("用户已下线");
    await load();
  } catch (cause) {
    if (!isCancelled(cause)) ElMessage.error(errorMessage(cause));
  }
}
