<script setup lang="ts">
import { ElDropdown, ElDropdownItem, ElDropdownMenu } from 'element-plus'
import { MoreFilled } from '@element-plus/icons-vue'
export interface ArtMoreAction {
  key: string
  label: string
  disabled?: boolean
  danger?: boolean
}
const props = defineProps<{ actions: ArtMoreAction[] }>()
const emit = defineEmits<{ select: [action: ArtMoreAction] }>()
function select(key: string) {
  const action = props.actions.find((item) => item.key === key)
  if (action) emit('select', action)
}
</script>

<template>
  <ElDropdown v-if="actions.length" trigger="click" @command="select">
    <button type="button" class="art-button-table is-more" aria-label="更多操作">
      <MoreFilled />
    </button>
    <template #dropdown>
      <ElDropdownMenu>
        <ElDropdownItem
          v-for="item in actions"
          :key="item.key"
          :command="item.key"
          :disabled="item.disabled"
        >
          <span :class="{ 'art-button-more__danger': item.danger }">{{ item.label }}</span>
        </ElDropdownItem>
      </ElDropdownMenu>
    </template>
  </ElDropdown>
</template>
