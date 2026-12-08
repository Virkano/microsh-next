<script setup lang="ts">
import type { SystemSettings } from '@microsh/core'
import { ElSwitch } from '@microsh/ui'

const settings = defineModel<SystemSettings>('settings', { required: true })
</script>

<template>
  <section class="art-settings-group art-settings-toggles" aria-label="基础功能">
    <h3>界面显示</h3>
    <label>
      <span>菜单折叠按钮</span>
      <ElSwitch v-model="settings.display.showMenuButton" />
    </label>
    <label>
      <span>工作标签</span>
      <ElSwitch v-model="settings.display.showTabs" />
    </label>
    <label>
      <span>面包屑</span>
      <ElSwitch v-model="settings.display.showBreadcrumb" />
    </label>
    <label>
      <span>菜单搜索</span>
      <ElSwitch v-model="settings.display.showMenuSearch" />
    </label>
    <label>
      <span>快捷入口</span>
      <ElSwitch v-model="settings.display.showQuickAccess" />
    </label>
    <label>
      <span>刷新按钮</span>
      <ElSwitch v-model="settings.display.showRefresh" />
    </label>
    <label>
      <span>全屏按钮</span>
      <ElSwitch v-model="settings.display.showFullscreen" />
    </label>
    <label>
      <span>通知入口</span>
      <ElSwitch v-model="settings.display.showNotifications" />
    </label>
    <h3>菜单与标签</h3>
    <label>
      <span>菜单手风琴</span>
      <ElSwitch v-model="settings.menu.uniqueOpened" />
    </label>
    <label>
      <span>子菜单图标</span>
      <ElSwitch v-model="settings.menu.showItemIcons" />
    </label>
    <label>
      <span>保留工作标签</span>
      <ElSwitch v-model="settings.features.persistTabs" />
    </label>
    <h3>页面效果</h3>
    <label>
      <span>导航进度条</span>
      <ElSwitch v-model="settings.features.showProgress" />
    </label>
    <label>
      <span>色弱模式</span>
      <ElSwitch v-model="settings.features.colorWeak" />
    </label>
    <label>
      <span>页面水印</span>
      <ElSwitch v-model="settings.features.watermark" />
    </label>
  </section>
</template>
