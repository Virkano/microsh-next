<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElButton, ElInput, ElTree } from 'element-plus'
import { filterTree } from '@microsh/core'

type TreeNode = Record<string, unknown>
const props = withDefaults(
  defineProps<{
    title: string
    data: TreeNode[]
    selectedLabel?: string
    labelKey?: string
    childrenKey?: string
  }>(),
  { selectedLabel: '', labelKey: 'label', childrenKey: 'children' }
)
const emit = defineEmits<{ select: [node: TreeNode]; clear: [] }>()
const search = ref('')
const filtered = computed(() => {
  const term = search.value.trim().toLowerCase()
  return term
    ? filterTree(props.data, (node) =>
        String(node[props.labelKey] ?? '')
          .toLowerCase()
          .includes(term)
      )
    : props.data
})
</script>

<template>
  <aside class="art-tree-panel art-card-xs">
    <div class="art-tree-panel__heading">
      <strong>{{ title }}</strong>
      <ElButton v-if="selectedLabel" link type="primary" @click="emit('clear')">清除</ElButton>
    </div>
    <ElInput
      v-model="search"
      :placeholder="`搜索${title}`"
      clearable
      class="art-tree-panel__search"
    />
    <ElTree
      :data="filtered"
      node-key="id"
      default-expand-all
      highlight-current
      :props="{ label: labelKey, children: childrenKey }"
      @node-click="(node) => emit('select', node as TreeNode)"
    />
  </aside>
</template>
