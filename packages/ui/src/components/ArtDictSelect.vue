<script setup lang="ts">
import { ElOption, ElSelect } from 'element-plus'

/** 由业务应用从自己的字典接口获取，组件包不绑定某个后端。 */
export interface ArtDictOption {
  label: string
  value: string | number
  disabled?: boolean
  type?: 'primary' | 'success' | 'warning' | 'danger' | 'info'
}

withDefaults(
  defineProps<{
    modelValue?: string | number
    options: readonly ArtDictOption[]
    placeholder?: string
    clearable?: boolean
    disabled?: boolean
  }>(),
  { placeholder: '请选择', clearable: true, disabled: false }
)
const emit = defineEmits<{ 'update:modelValue': [value: string | number | undefined] }>()

function update(value: string | number | undefined) {
  emit('update:modelValue', value)
}
</script>

<template>
  <ElSelect
    :model-value="modelValue"
    :placeholder="placeholder"
    :clearable="clearable"
    :disabled="disabled"
    @update:model-value="update"
  >
    <ElOption
      v-for="option in options"
      :key="option.value"
      :label="option.label"
      :value="option.value"
      :disabled="option.disabled"
    />
  </ElSelect>
</template>
