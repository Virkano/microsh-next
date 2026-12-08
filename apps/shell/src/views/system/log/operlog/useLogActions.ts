import { ElMessage, ElMessageBox } from '@microsh/ui'
import { clearSystemLogs } from '@/api/system/log'
import { errorMessage, isCancelled } from '@/composables/crud/errors'

export async function cleanLogs(apiBase: string, load: () => Promise<void>) {
  try {
    await ElMessageBox.confirm('确定清空当前类型的全部日志吗？此操作无法撤销。', '清空日志', {
      type: 'warning'
    })
    await clearSystemLogs(apiBase)
    ElMessage.success('日志已清空')
    await load()
  } catch (cause) {
    if (!isCancelled(cause)) ElMessage.error(errorMessage(cause))
  }
}
