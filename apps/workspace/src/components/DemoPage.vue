<script setup lang="ts">
import { ref } from 'vue'
import { ArtIcon } from '@microsh/ui'

withDefaults(
  defineProps<{
    title: string
    description: string
    importName?: string
    importFrom?: string
    code?: string
  }>(),
  { importFrom: '@microsh/ui' }
)
const showCode = ref(false)
</script>
<template>
  <section class="demo-page">
    <header class="demo-page__head">
      <div>
        <span class="demo-page__eyebrow">
          {{ importName ? '组件中心 / COMPONENT' : '功能示例 / EXAMPLE' }}
        </span>
        <h2>{{ title }}</h2>
        <p>{{ description }}</p>
      </div>
      <button
        v-if="code"
        type="button"
        class="demo-page__code-toggle"
        :aria-expanded="showCode"
        @click="showCode = !showCode"
      >
        <ArtIcon name="ri:code-s-slash-line" />
        {{ showCode ? '收起用法' : '查看用法' }}
      </button>
    </header>
    <div class="demo-page__canvas"><slot /></div>
    <div v-if="importName" class="demo-page__package">
      <span>来源</span>
      <code>import { {{ importName }} } from '{{ importFrom }}'</code>
    </div>
    <pre v-if="code && showCode" class="demo-page__code"><code>{{ code }}</code></pre>
    <div v-if="$slots.notes" class="demo-page__notes">
      <slot name="notes" />
    </div>
  </section>
</template>
