import { ElMessage, ElMessageBox } from '@microsh/ui'
import { disconnectUser } from '@/api/monitor/online'
import { errorMessage, isCancelled } from '@/composables/crud/errors'
import type { AdminRow } from '@/composables/crud/tree'

export async function forceLogout(row: AdminRow, load: () => Promise<void>) {
  try {
    await ElMessageBox.confirm(`确定强制退出用户「${row.userName}」吗？`, '强制下线', {
      type: 'warning'
    })
    await disconnectUser(row.tokenId)
    ElMessage.success('用户已下线')
    await load()
  } catch (cause) {
    if (!isCancelled(cause)) ElMessage.error(errorMessage(cause))
  }
}
