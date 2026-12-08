<script setup lang="ts">
import { defaultSystemSettings, systemSettingOptions, type SystemSettings } from '@microsh/core'
import { ArtIcon } from '@microsh/ui'

const settings = defineModel<SystemSettings>('settings', { required: true })
</script>

<template>
  <section class="art-settings-group" aria-label="主题外观">
    <h3>主题模式</h3>
    <div class="art-settings-preview-grid art-settings-theme-grid">
      <button
        v-for="option in systemSettingOptions.themes"
        :key="option.value"
        type="button"
        class="art-settings-preview"
        :class="{ 'is-active': settings.theme.mode === option.value }"
        :aria-pressed="settings.theme.mode === option.value"
        @click="settings.theme.mode = option.value"
      >
        <span class="art-settings-mini-theme" :data-preview-theme="option.value">
          <i />
          <i />
          <i />
        </span>
        <span>{{ option.label }}</span>
      </button>
    </div>
    <h3>菜单风格</h3>
    <div class="art-settings-preview-grid art-settings-theme-grid">
      <button
        v-for="option in systemSettingOptions.menuThemes"
        :key="option.value"
        type="button"
        class="art-settings-preview"
        :class="{ 'is-active': settings.menu.theme === option.value }"
        :aria-pressed="settings.menu.theme === option.value"
        @click="settings.menu.theme = option.value"
      >
        <span class="art-settings-mini-menu" :data-preview-menu="option.value">
          <i />
          <i />
          <i />
        </span>
        <span>{{ option.label }}</span>
      </button>
    </div>
    <h3>主题色</h3>
    <div class="art-settings-colors">
      <button
        v-for="color in defaultSystemSettings.theme.colors"
        :key="color"
        type="button"
        :style="{ background: color }"
        :class="{ 'is-active': settings.theme.color === color }"
        :aria-label="'主题色 ' + color"
        :aria-pressed="settings.theme.color === color"
        @click="settings.theme.color = color"
      >
        <ArtIcon v-if="settings.theme.color === color" name="ri:check-line" />
      </button>
    </div>
    <h3>卡片风格</h3>
    <div class="art-settings-choice">
      <button
        type="button"
        :class="{ 'is-active': settings.style.boxMode === 'border-mode' }"
        @click="settings.style.boxMode = 'border-mode'"
      >
        边框
      </button>
      <button
        type="button"
        :class="{ 'is-active': settings.style.boxMode === 'shadow-mode' }"
        @click="settings.style.boxMode = 'shadow-mode'"
      >
        阴影
      </button>
    </div>
    <h3>页面圆角</h3>
    <div class="art-settings-choice">
      <button
        v-for="radius in systemSettingOptions.radii"
        :key="radius"
        type="button"
        :class="{ 'is-active': settings.style.radius === radius }"
        @click="settings.style.radius = radius"
      >
        {{ radius }}px
      </button>
    </div>
  </section>
</template>
