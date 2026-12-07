<script setup lang="ts">
import { ref } from 'vue'
import { ElButton, ElTabPane, ElTabs } from '@microsh/ui'
import DemoPage from '../../../components/DemoPage.vue'
const standard = ref('profile')
const cards = ref('overview')
const tabs = ref(['概览', '报表'])
function addTab() {
  tabs.value.push(`页面 ${tabs.value.length + 1}`)
  cards.value = tabs.value.at(-1) || '概览'
}
function removeTab(name: string | number) {
  tabs.value = tabs.value.filter((item) => item !== String(name))
  if (cards.value === name) cards.value = tabs.value[0] || ''
}
</script>
<template>
  <DemoPage
    title="标签页"
    description="基础切换、卡片样式和动态增删三种使用方式。"
    code="<ElTabs v-model='active' type='card' closable>\n  <ElTabPane label='概览' name='overview' />\n</ElTabs>"
    ><div class="demo-grid">
      <div class="demo-panel">
        <h3>基础标签</h3>
        <ElTabs v-model="standard"
          ><ElTabPane label="资料" name="profile">资料内容</ElTabPane
          ><ElTabPane label="安全" name="security">安全设置内容</ElTabPane
          ><ElTabPane label="通知" name="notice">通知设置内容</ElTabPane></ElTabs
        >
      </div>
      <div class="demo-panel">
        <div class="demo-row" style="justify-content: space-between">
          <h3>动态卡片</h3>
          <ElButton size="small" @click="addTab">新增标签</ElButton>
        </div>
        <ElTabs v-model="cards" type="card" closable @tab-remove="removeTab"
          ><ElTabPane v-for="item in tabs" :key="item" :label="item" :name="item"
            >{{ item }}内容</ElTabPane
          ></ElTabs
        >
      </div>
    </div></DemoPage
  >
</template>
