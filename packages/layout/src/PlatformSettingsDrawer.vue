<script setup lang="ts">
import { getSystemSettingsDefaults, type SystemSettings } from '@microsh/core'
import { ElDrawer, ElMessage } from '@microsh/ui'
import SettingsAppearance from './settings/SettingsAppearance.vue'
import SettingsNavigation from './settings/SettingsNavigation.vue'
import SettingsFeatures from './settings/SettingsFeatures.vue'

const settings = defineModel<SystemSettings>('settings', { required: true })
const open = defineModel<boolean>('open', { required: true })

/** 保留原响应式对象，主布局和所有子设置组件会立即得到新默认值。 */
function reset() {
  const defaults = getSystemSettingsDefaults()
  for (const section of Object.keys(defaults) as (keyof SystemSettings)[])
    Object.assign(settings.value[section], defaults[section])
  ElMessage.success('已恢复默认设置')
}

async function copyConfig() {
  try {
    await navigator.clipboard.writeText(JSON.stringify(settings.value, null, 2))
    ElMessage.success('设置配置已复制')
  } catch {
    ElMessage.error('复制失败，请检查浏览器剪贴板权限')
  }
}
</script>

<template>
  <ElDrawer v-model="open" title="界面设置" size="400px" append-to-body class="art-settings-drawer">
    <p class="art-settings-intro">调整后即时生效，并在刷新页面后保留。</p>
    <SettingsAppearance :settings="settings" />
    <SettingsNavigation :settings="settings" />
    <SettingsFeatures :settings="settings" />
    <div class="art-settings-actions">
      <button type="button" @click="copyConfig">复制配置</button>
      <button type="button" @click="reset">恢复默认设置</button>
    </div>
  </ElDrawer>
</template>
