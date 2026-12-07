<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { createWebSocketClient } from '@microsh/core/browser'
import { ElButton, ElInput } from '@microsh/ui'
import DemoPage from '../../../components/DemoPage.vue'
const url = ref('')
const validUrl = computed(() => /^wss?:\/\//i.test(url.value.trim()))
const message = ref('Hello Microsh')
const state = ref('未连接')
const log = ref<string[]>([])
let client: ReturnType<typeof createWebSocketClient> | null = null
function connect() {
  if (!validUrl.value) {
    state.value = '请输入 ws:// 或 wss:// 地址'
    return
  }
  client?.close()
  client = createWebSocketClient({
    url: url.value,
    onOpen: () => {
      state.value = '已连接'
      log.value.push('连接成功')
    },
    onMessage: (event) => log.value.push(`收到：${event.data}`),
    onError: () => {
      state.value = '连接失败'
    },
    maxReconnectAttempts: 0
  })
  state.value = '连接中'
  client.connect()
}
function send() {
  client?.send(message.value)
  log.value.push(`发送：${message.value}`)
}
function disconnect() {
  client?.close()
  state.value = '已断开'
}
onBeforeUnmount(disconnect)
</script>
<template>
  <DemoPage
    title="Socket 连接"
    description="输入 WebSocket 地址后连接、发送消息并观察事件；示例不自动建立连接。"
    code="const client = createWebSocketClient({ url, onMessage })\nclient.connect()\nclient.send('hello')"
    ><div class="demo-panel">
      <div class="demo-row">
        <ElInput v-model="url" style="max-width: 400px" placeholder="wss://..." /><ElButton
          type="primary"
          :disabled="!validUrl"
          @click="connect"
          >连接</ElButton
        ><ElButton @click="disconnect">断开</ElButton><span class="demo-muted">{{ state }}</span>
      </div>
      <div class="demo-row" style="margin-top: 14px">
        <ElInput v-model="message" style="max-width: 400px" placeholder="消息内容" /><ElButton
          :disabled="state !== '已连接'"
          @click="send"
          >发送</ElButton
        >
      </div>
      <div class="demo-socket-log">
        <div v-for="(entry, index) in log" :key="index">{{ entry }}</div>
        <span v-if="!log.length" class="demo-muted">等待连接和消息…</span>
      </div>
    </div></DemoPage
  >
</template>
