import { ElMessage, ElMessageBox } from "@microsh/ui";
import { api } from "../../../admin/api";
import { errorMessage, isCancelled } from "../../../admin/errors";
import type { AdminRow } from "../../../admin/tree";

export async function resetUserPassword(row: AdminRow) {
  try {
    const answer = await ElMessageBox.prompt(
      `为 ${row.userName} 设置新密码`,
      "重置密码",
      {
        inputType: "password",
        inputPattern: /^.{5,20}$/,
        inputErrorMessage: "密码长度为 5 到 20 位",
      },
    );
    await api("/system/user/resetPwd", "PUT", {
      userId: row.userId,
      password: answer.value,
    });
    ElMessage.success("密码已重置");
  } catch (cause) {
    if (!isCancelled(cause)) ElMessage.error(errorMessage(cause));
  }
}
