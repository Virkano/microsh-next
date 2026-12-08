<script setup lang="ts">
import { computed, type Component } from 'vue'
import { ElTooltip } from 'element-plus'
import { Delete, EditPen, Plus, View } from '@element-plus/icons-vue'
const props = withDefaults(
  defineProps<{
    type?: 'add' | 'edit' | 'delete' | 'view'
    label?: string
    icon?: Component
    disabled?: boolean
  }>(),
  { type: 'view', disabled: false }
)
const emit = defineEmits<{ click: [] }>()
const icons = { add: Plus, edit: EditPen, delete: Delete, view: View }
const title = computed(
  () => props.label || { add: '新增', edit: '编辑', delete: '删除', view: '查看' }[props.type]
)
</script>

<template>
  <ElTooltip :content="title" placement="top">
    <button
      type="button"
      class="art-button-table"
      :class="`is-${type}`"
      :aria-label="title"
      :disabled="disabled"
      @click="emit('click')"
    >
      <component :is="icon || icons[type]" />
    </button>
  </ElTooltip>
</template>
