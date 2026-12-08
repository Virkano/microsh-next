<script setup lang="ts">
import { systemSettingOptions, type SystemSettings } from '@microsh/core'
import { ArtIcon, ElInputNumber } from '@microsh/ui'

const settings = defineModel<SystemSettings>('settings', { required: true })
</script>

<template>
  <section class="art-settings-group" aria-label="布局与导航">
    <h3>菜单布局</h3>
    <div class="art-settings-preview-grid art-settings-layout-grid">
      <button
        v-for="option in systemSettingOptions.menuLayouts"
        :key="option.value"
        type="button"
        class="art-settings-preview"
        :class="{ 'is-active': settings.menu.layout === option.value }"
        :aria-pressed="settings.menu.layout === option.value"
        @click="settings.menu.layout = option.value"
      >
        <ArtIcon :name="option.icon" :size="25" />
        <span>{{ option.label }}</span>
      </button>
    </div>
    <h3>内容宽度</h3>
    <div class="art-settings-choice">
      <button
        type="button"
        :class="{ 'is-active': settings.style.contentWidth === 'fluid' }"
        @click="settings.style.contentWidth = 'fluid'"
      >
        自适应
      </button>
      <button
        type="button"
        :class="{ 'is-active': settings.style.contentWidth === 'contained' }"
        @click="settings.style.contentWidth = 'contained'"
      >
        居中
      </button>
    </div>
    <label class="art-settings-field">
      <span>菜单展开宽度</span>
      <ElInputNumber
        v-model="settings.menu.width"
        :min="180"
        :max="320"
        :step="10"
        size="small"
        controls-position="right"
      />
    </label>
    <h3>工作标签风格</h3>
    <div class="art-settings-choice">
      <button
        v-for="option in systemSettingOptions.tabStyles"
        :key="option.value"
        type="button"
        :class="{ 'is-active': settings.style.tabStyle === option.value }"
        @click="settings.style.tabStyle = option.value"
      >
        {{ option.label }}
      </button>
    </div>
    <h3>页面切换效果</h3>
    <div class="art-settings-choice">
      <button
        v-for="option in systemSettingOptions.transitions"
        :key="option.value"
        type="button"
        :class="{ 'is-active': settings.style.pageTransition === option.value }"
        @click="settings.style.pageTransition = option.value"
      >
        {{ option.label }}
      </button>
    </div>
  </section>
</template>
