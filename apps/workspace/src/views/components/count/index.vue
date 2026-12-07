<script setup lang="ts">
import { ref } from 'vue'
import { ArtCountTo, ElButton, ElInputNumber } from '@microsh/ui'
import DemoPage from '../../../components/DemoPage.vue'
const target = ref(12860)
const amount = ref(12860)
</script>
<template>
  <DemoPage
    title="数字滚动"
    description="目标值变化时平滑过渡；支持前缀、后缀和小数位。"
    import-name="ArtCountTo"
    code="<ArtCountTo :target='target' :duration='1200' suffix=' 次' />"
    ><div class="demo-grid">
      <div class="demo-panel">
        <h3>统计数值</h3>
        <p class="widget-showcase__number">
          <ArtCountTo :target="target" suffix=" 次" />
        </p>
        <div class="demo-row">
          <ElInputNumber v-model="amount" :min="0" :step="500" /><ElButton
            type="primary"
            @click="target = amount"
            >更新数值</ElButton
          >
        </div>
      </div>
      <div class="demo-panel">
        <h3>金额格式</h3>
        <p class="widget-showcase__number">
          <ArtCountTo :target="target / 3" prefix="¥" :decimals="2" suffix=" 元" />
        </p>
        <span class="demo-muted">两个实例复用同一个组件</span>
      </div>
    </div></DemoPage
  >
</template>
