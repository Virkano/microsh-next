<script setup lang="ts">
import { reactive } from 'vue'
import { ElDialog, ElTable, ElTableColumn } from '@microsh/ui'
import type { useAdminActions } from '../useAdminActions'

const props = defineProps<{ actions: ReturnType<typeof useAdminActions> }>()
const state = reactive(props.actions)
</script>

<template>
  <ElDialog v-model="state.jobLogDialog" title="任务执行日志" width="800px">
    <ElTable :data="state.jobLogs" max-height="460">
      <ElTableColumn prop="jobName" label="任务" />
      <ElTableColumn prop="status" label="状态" />
      <ElTableColumn prop="jobMessage" label="执行结果" show-overflow-tooltip />
      <ElTableColumn prop="createTime" label="时间" />
    </ElTable>
  </ElDialog>
</template>
