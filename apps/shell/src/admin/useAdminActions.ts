import { ElMessage, type ArtMoreAction } from "@microsh/ui";
import type { ComputedRef } from "vue";
import { api } from "./api";
import { errorMessage } from "./errors";
import type { Module } from "./modules";
import type { AdminRow } from "./tree";
import { useJobActions } from "../views/monitor/job/useJobActions";
import { resetUserPassword } from "../views/system/user/useUserActions";
import { forceLogout } from "../views/monitor/online/useOnlineActions";
import { cleanLogs } from "../views/system/log/operlog/useLogActions";

interface ActionContext {
  moduleKey: () => string;
  module: ComputedRef<Module>;
  can: (action: string) => boolean;
  load: () => Promise<void>;
}

export function useAdminActions(ctx: ActionContext) {
  const jobs = useJobActions();

  function moreActions(row: AdminRow): ArtMoreAction[] {
    const actions: ArtMoreAction[] = [];
    if (ctx.moduleKey() === "user" && ctx.can("edit"))
      actions.push({ key: "resetPassword", label: "重置密码" });
    if (
      (["user", "role"].includes(ctx.moduleKey()) && ctx.can("edit")) ||
      (ctx.moduleKey() === "job" && ctx.can("changeStatus"))
    )
      actions.push({
        key: "status",
        label: row.status === "0" ? "停用" : "启用",
      });
    if (ctx.moduleKey() === "job") {
      if (ctx.can("changeStatus"))
        actions.push({ key: "run", label: "立即执行" });
      if (ctx.can("list")) actions.push({ key: "jobLogs", label: "执行日志" });
    }
    if (ctx.moduleKey() === "online" && ctx.can("forceLogout"))
      actions.push({ key: "forceLogout", label: "强制下线", danger: true });
    return actions;
  }
  async function changeStatus(row: AdminRow) {
    const status = row.status === "0" ? "1" : "0";
    try {
      await api(`${ctx.module.value.api}/changeStatus`, "PUT", {
        [ctx.module.value.id]: row[ctx.module.value.id],
        status,
      });
      ElMessage.success("状态已更新");
      await ctx.load();
    } catch (cause) {
      ElMessage.error(errorMessage(cause));
    }
  }
  async function refreshCache() {
    try {
      await api(`${ctx.module.value.api}/refreshCache`, "DELETE");
      ElMessage.success("缓存已刷新");
    } catch (cause) {
      ElMessage.error(errorMessage(cause));
    }
  }
  function onMore(action: ArtMoreAction, row: AdminRow) {
    const commands: Record<string, () => void> = {
      resetPassword: () => {
        void resetUserPassword(row);
      },
      status: () => {
        void changeStatus(row);
      },
      run: () => {
        void jobs.runJob(row);
      },
      jobLogs: () => {
        void jobs.showJobLogs(row);
      },
      forceLogout: () => {
        void forceLogout(row, ctx.load);
      },
    };
    commands[action.key]?.();
  }
  return {
    ...jobs,
    moreActions,
    onMore,
    refreshCache,
    cleanLogs: () => cleanLogs(ctx.module.value.api, ctx.load),
  };
}
