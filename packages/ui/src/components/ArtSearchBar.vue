<script setup lang="ts">
import { computed, ref, toRaw, watch, type Component } from 'vue'
import {
  ElButton,
  ElCascader,
  ElCheckbox,
  ElCheckboxGroup,
  ElCol,
  ElDatePicker,
  ElForm,
  ElFormItem,
  ElInput,
  ElInputNumber,
  ElInputTag,
  ElOption,
  ElRadio,
  ElRadioGroup,
  ElRate,
  ElRow,
  ElSelect,
  ElSlider,
  ElSwitch,
  ElTimePicker,
  ElTimeSelect,
  ElTreeSelect,
  type FormInstance,
  type FormRules
} from 'element-plus'
import { defaultSystemSettings } from '@microsh/core'
import { ArrowDown, ArrowUp } from '@element-plus/icons-vue'

/** 参考 art-pro 的可配置搜索栏；公共包不依赖应用级 store 或国际化实例。 */
export interface ArtSearchItem {
  key: string
  label: string
  type?:
    | 'input'
    | 'inputTag'
    | 'select'
    | 'number'
    | 'switch'
    | 'checkboxgroup'
    | 'radiogroup'
    | 'date'
    | 'daterange'
    | 'datetime'
    | 'datetimerange'
    | 'treeselect'
    | 'cascader'
    | 'rate'
    | 'slider'
    | 'timepicker'
    | 'timeselect'
  span?: number
  hidden?: boolean
  placeholder?: string
  options?: {
    label: string
    value: string | number | boolean
    children?: ArtSearchItem['options']
  }[]
  props?: Record<string, unknown>
  component?: Component
}
const props = withDefaults(
  defineProps<{
    items: ArtSearchItem[]
    span?: number
    labelWidth?: string
    showExpand?: boolean
    collapsedCount?: number
    defaultExpanded?: boolean
    showSearch?: boolean
    showReset?: boolean
    loading?: boolean
    rules?: FormRules
  }>(),
  {
    span: defaultSystemSettings.search.span,
    labelWidth: defaultSystemSettings.search.labelWidth,
    showExpand: defaultSystemSettings.search.showExpand,
    defaultExpanded: defaultSystemSettings.search.defaultExpanded,
    showSearch: true,
    showReset: true,
    loading: false
  }
)
const model = defineModel<Record<string, unknown>>({ required: true })
const emit = defineEmits<{ search: [params: Record<string, unknown>]; reset: [] }>()
const expanded = ref(props.defaultExpanded)
const formRef = ref<FormInstance | null>(null)
const initial = ref<Record<string, unknown>>(structuredClone(toRaw(model.value)))
const collapsedLimit = computed(
  () => props.collapsedCount ?? Math.max(1, Math.floor(24 / props.span) - 1)
)
const visibleItems = computed(() => {
  const items = props.items.filter((item) => !item.hidden)
  return expanded.value || !props.showExpand ? items : items.slice(0, collapsedLimit.value)
})
const canExpand = computed(
  () => props.showExpand && props.items.filter((item) => !item.hidden).length > collapsedLimit.value
)
const spanFor = (item: ArtSearchItem) => Math.min(24, Math.max(1, item.span || props.span))
function componentFor(item: ArtSearchItem): Component {
  if (item.component) return item.component
  return (
    (
      {
        inputTag: ElInputTag,
        select: ElSelect,
        number: ElInputNumber,
        switch: ElSwitch,
        checkboxgroup: ElCheckboxGroup,
        radiogroup: ElRadioGroup,
        date: ElDatePicker,
        daterange: ElDatePicker,
        datetime: ElDatePicker,
        datetimerange: ElDatePicker,
        treeselect: ElTreeSelect,
        cascader: ElCascader,
        rate: ElRate,
        slider: ElSlider,
        timepicker: ElTimePicker,
        timeselect: ElTimeSelect
      } as Record<string, Component>
    )[item.type || 'input'] || ElInput
  )
}
function fieldProps(item: ArtSearchItem): Record<string, unknown> {
  return {
    clearable: true,
    placeholder: item.placeholder || `请输入${item.label}`,
    ...(item.type === 'daterange' || item.type === 'datetimerange'
      ? { type: item.type, valueFormat: 'YYYY-MM-DD' }
      : item.type === 'date' || item.type === 'datetime'
        ? { type: item.type, valueFormat: 'YYYY-MM-DD' }
        : {}),
    ...(item.type === 'cascader' ? { options: item.options } : {}),
    ...item.props
  }
}
function setValue(key: string, value: unknown) {
  const next = { ...model.value }
  if (value === '' || value === undefined || value === null) delete next[key]
  else next[key] = value
  model.value = next
}
function clean(value: unknown): unknown {
  if (typeof value === 'string') return value.trim() || undefined
  if (Array.isArray(value)) {
    const values = value.map(clean).filter((item) => item !== undefined)
    return values.length ? values : undefined
  }
  if (value && typeof value === 'object') {
    const entries = Object.entries(value)
      .map(([key, item]) => [key, clean(item)] as const)
      .filter(([, item]) => item !== undefined)
    return entries.length ? Object.fromEntries(entries) : undefined
  }
  return value ?? undefined
}
function output(): Record<string, unknown> {
  return (clean(toRaw(model.value)) || {}) as Record<string, unknown>
}
function search() {
  emit('search', output())
}
function reset() {
  formRef.value?.clearValidate()
  model.value = structuredClone(toRaw(initial.value))
  emit('reset')
}
function setInitial(value: Record<string, unknown>) {
  initial.value = structuredClone(toRaw(value))
}
watch(
  () => props.defaultExpanded,
  (value) => {
    expanded.value = value
  }
)
defineExpose({ getOutput: output, reset, setInitial, validate: () => formRef.value?.validate() })
</script>

<template>
  <section class="art-search-bar art-card-xs" aria-label="筛选条件">
    <ElForm
      ref="formRef"
      :model="model"
      :rules="rules"
      :label-width="labelWidth"
      @submit.prevent="search"
    >
      <ElRow :gutter="12" class="art-search-bar__row">
        <ElCol
          v-for="item in visibleItems"
          :key="item.key"
          :xs="24"
          :sm="12"
          :md="12"
          :lg="spanFor(item)"
          :xl="spanFor(item)"
        >
          <ElFormItem :label="item.label" :prop="item.key">
            <slot
              :name="item.key"
              :item="item"
              :model="model"
              :set-value="(value: unknown) => setValue(item.key, value)"
            >
              <component
                :is="componentFor(item)"
                :model-value="model[item.key]"
                v-bind="fieldProps(item)"
                @update:model-value="setValue(item.key, $event)"
              >
                <template v-if="item.type === 'select'">
                  <ElOption
                    v-for="option in item.options || []"
                    :key="String(option.value)"
                    :label="option.label"
                    :value="option.value"
                  />
                </template>
                <template v-if="item.type === 'checkboxgroup'">
                  <ElCheckbox
                    v-for="option in item.options || []"
                    :key="String(option.value)"
                    :value="option.value"
                  >
                    {{ option.label }}
                  </ElCheckbox>
                </template>
                <template v-if="item.type === 'radiogroup'">
                  <ElRadio
                    v-for="option in item.options || []"
                    :key="String(option.value)"
                    :value="option.value"
                  >
                    {{ option.label }}
                  </ElRadio>
                </template>
              </component>
            </slot>
          </ElFormItem>
        </ElCol>
        <ElCol :xs="24" :sm="24" :md="24" :lg="span" :xl="span" class="art-search-bar__actions">
          <div class="art-search-bar__buttons">
            <ElButton v-if="showReset" @click="reset">重置</ElButton>
            <ElButton v-if="showSearch" type="primary" native-type="submit" :loading="loading">
              查询
            </ElButton>
            <button
              v-if="canExpand"
              class="art-search-bar__expand"
              type="button"
              :aria-expanded="expanded"
              @click="expanded = !expanded"
            >
              {{ expanded ? '收起' : '展开' }}
              <ArrowUp v-if="expanded" class="art-search-bar__expand-icon" aria-hidden="true" />
              <ArrowDown v-else class="art-search-bar__expand-icon" aria-hidden="true" />
            </button>
          </div>
        </ElCol>
      </ElRow>
    </ElForm>
  </section>
</template>
