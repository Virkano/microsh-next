<script setup lang="ts">
import { onMounted, ref, shallowRef } from 'vue'
import { ElButton, ElInput } from '@microsh/ui'
import { useRoute, useRouter } from 'vue-router'
import { useManifest } from '@/manifest'
import { safeDestination } from '@/router'
import { AUTH_EXPIRED_KEY } from '@/api/token'
import { isDemoMode, loadAccess, loadCaptcha, login, type Captcha } from '@/session'

const route = useRoute()
const router = useRouter()
const manifest = useManifest()
const username = ref(isDemoMode ? 'demo' : '')
const password = ref(isDemoMode ? 'demo' : '')
const captchaCode = ref('')
const captcha = shallowRef<Captcha | null>(null)
const captchaBusy = ref(false)
const busy = ref(false)
const expired = route.query.reason === 'expired' || sessionStorage.getItem(AUTH_EXPIRED_KEY) === '1'
sessionStorage.removeItem(AUTH_EXPIRED_KEY)
const error = ref(expired ? '登录已过期，请重新登录' : '')

async function refreshCaptcha() {
  captchaBusy.value = true
  captcha.value = null
  captchaCode.value = ''
  try {
    captcha.value = await loadCaptcha()
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : '验证码加载失败'
  } finally {
    captchaBusy.value = false
  }
}

onMounted(() => {
  if (!isDemoMode) void refreshCaptcha()
})

async function submit() {
  if (busy.value) return
  error.value = ''
  busy.value = true
  try {
    const challenge = captcha.value?.enabled
      ? { code: captchaCode.value, uuid: captcha.value.uuid! }
      : undefined
    await login(username.value, password.value, challenge)
    await loadAccess(manifest)
    await router.replace(safeDestination(route.query.redirect))
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : '登录失败'
    if (!isDemoMode) void refreshCaptcha()
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="art-login-page">
    <aside class="art-login-left">
      <div class="art-login-brand">
        <span class="art-login-logo">M</span>
        <strong>Microsh</strong>
      </div>
      <img class="art-login-illustration" src="/art-pro-login.svg" alt="" />
      <div class="art-login-left-copy">
        <h1>欢迎使用 Microsh</h1>
        <p>统一入口 · 独立应用 · 若依权限</p>
      </div>
    </aside>
    <div class="art-login-right">
      <div class="art-login-mobile-brand">
        <span class="art-login-logo">M</span>
        <strong>Microsh</strong>
      </div>
      <div class="art-login-form-wrap">
        <h2>欢迎回来</h2>
        <p>登录后进入工作台，原来的页面地址会保留。</p>
        <form @submit.prevent="submit">
          <label for="username">账号</label>
          <ElInput
            id="username"
            v-model="username"
            size="large"
            autocomplete="username"
            placeholder="请输入账号"
          />
          <label for="password">密码</label>
          <ElInput
            id="password"
            v-model="password"
            size="large"
            type="password"
            autocomplete="current-password"
            show-password
            placeholder="请输入密码"
          />
          <template v-if="captcha?.enabled">
            <label for="captcha-code">验证码</label>
            <div class="art-login-captcha-row">
              <ElInput
                id="captcha-code"
                v-model="captchaCode"
                size="large"
                autocomplete="off"
                placeholder="请输入计算结果"
              />
              <button
                type="button"
                class="art-login-captcha-image"
                :disabled="captchaBusy"
                aria-label="刷新验证码"
                @click="refreshCaptcha"
              >
                <img :src="`data:image/jpeg;base64,${captcha.image}`" alt="验证码，点击可刷新" />
              </button>
            </div>
          </template>
          <p v-if="error" class="art-login-error" role="alert">{{ error }}</p>
          <ElButton
            class="art-login-submit"
            type="primary"
            native-type="submit"
            size="large"
            :loading="busy"
            :disabled="!isDemoMode && !captcha"
          >
            登录
          </ElButton>
        </form>
        <p v-if="isDemoMode" class="art-login-demo">演示模式：输入任意非空账号和密码即可进入。</p>
      </div>
    </div>
  </div>
</template>
