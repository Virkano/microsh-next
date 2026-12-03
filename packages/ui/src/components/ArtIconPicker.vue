<script setup lang="ts">
import { computed, ref } from 'vue'
import remixIcons from '@iconify-json/ri/icons.json'
import { ElButton, ElInput, ElPopover } from 'element-plus'
import ArtIcon from './ArtIcon.vue'

defineOptions({ name: 'ArtIconPicker' })
const props = defineProps<{ normalize?: (value: string) => string }>()
const model = defineModel<string>({ default: '' })
const open = ref(false)
const search = ref('')
const allNames = Object.keys(remixIcons.icons)
const preview = computed(() => props.normalize?.(model.value) || model.value || 'ri:menu-line')
const visibleNames = computed(() => allNames.filter(name => name.includes(search.value.trim().toLowerCase())).slice(0, 120))
function choose(name: string) { model.value = 'ri:' + name; open.value = false }
</script>

<template>
  <div class="art-icon-picker">
    <ElInput v-model="model" placeholder="如 user 或 ri:user-line" clearable>
      <template #prefix><ArtIcon :name="preview" /></template>
      <template #append>
        <ElPopover v-model:visible="open" trigger="click" placement="bottom-end" :width="360">
          <template #reference><ElButton>选择图标</ElButton></template>
          <div class="art-icon-picker__panel">
            <ElInput v-model="search" placeholder="搜索 Remix 图标" clearable />
            <div class="art-icon-picker__grid">
              <button v-for="name in visibleNames" :key="name" type="button" :title="name" :aria-label="name" @click="choose(name)"><ArtIcon :name="'ri:' + name" /></button>
            </div>
            <small>显示前 {{ visibleNames.length }} 个结果，可输入名称筛选</small>
          </div>
        </ElPopover>
      </template>
    </ElInput>
  </div>
</template>
