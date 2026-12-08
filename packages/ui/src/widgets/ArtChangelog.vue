<script setup lang="ts">
export interface ReleaseNote {
  version: string
  date: string
  title: string
  detail: string[]
  remark?: string
  requireReLogin?: boolean
}

defineProps<{ entries: readonly ReleaseNote[] }>()
</script>

<template>
  <div class="art-changelog">
    <article
      v-for="entry in entries"
      :key="entry.version"
      class="art-widget-card art-changelog__entry"
    >
      <header>
        <span class="art-changelog__version">{{ entry.version }}</span>
        <time :datetime="entry.date">{{ entry.date }}</time>
      </header>
      <h3>{{ entry.title }}</h3>
      <ul>
        <li v-for="(detail, index) in entry.detail" :key="index">{{ detail }}</li>
      </ul>
      <p v-if="entry.remark" class="art-changelog__remark">{{ entry.remark }}</p>
      <span v-if="entry.requireReLogin" class="art-changelog__notice">升级后需要重新登录</span>
    </article>
  </div>
</template>
