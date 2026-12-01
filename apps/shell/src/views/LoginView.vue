<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useManifest } from '../manifest'
import { safeDestination } from '../router'
import { login } from '../session'

const route = useRoute()
const router = useRouter()
const manifest = useManifest()
const username = ref(import.meta.env.DEV ? 'demo' : '')
const password = ref(import.meta.env.DEV ? 'demo' : '')
const busy = ref(false)
const error = ref('')
const isDemo = import.meta.env.DEV

async function submit() {
  error.value = ''
  busy.value = true
  try {
    await login(username.value, password.value)
    await router.replace(safeDestination(route.query.redirect, manifest))
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : '登录失败'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-aside">
      <div class="login-kicker"><span class="shell-status-dot"></span> MICROSH PLATFORM / 001</div>
      <div class="login-aside-copy">
        <p>ONE SHELL.<br />MANY POSSIBILITIES.</p>
        <h1>把应用连接起来，<br />让体验保持一致。</h1>
        <span>统一入口 · 独立交付 · 清晰边界</span>
      </div>
      <div class="login-aside-footer">ARCHITECTURE PREVIEW <span>© 2026 MICROSH</span></div>
    </div>
    <div class="login-main">
      <div class="login-main-header">M<span>.</span> <span>MICROSH</span></div>
      <div class="login-panel">
        <div class="login-panel-step">01 / 身份验证</div>
        <h2>欢迎回来</h2>
        <p class="login-description">登录后进入统一工作台。深层链接会在登录后继续打开。</p>
        <form @submit.prevent="submit">
          <label for="username">账号</label>
          <input id="username" v-model="username" autocomplete="username" required placeholder="输入账号" />
          <label for="password">密码</label>
          <input id="password" v-model="password" type="password" autocomplete="current-password" required placeholder="输入密码" />
          <p v-if="error" class="login-error" role="alert">{{ error }}</p>
          <button class="login-submit" type="submit" :disabled="busy">
            {{ busy ? '正在登录…' : '进入平台' }} <span>↗</span>
          </button>
        </form>
        <p v-if="isDemo" class="login-demo-note">本地演示模式：任意非空账号和密码均可登录。</p>
      </div>
      <div class="login-main-footer">SECURE ACCESS <span>VUE 3 · VITE · QIANKUN</span></div>
    </div>
  </div>
</template>
