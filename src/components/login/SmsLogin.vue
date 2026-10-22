<template>
  <div class="space-y-4">
    <Input v-model="phone" label="手机号" placeholder="请输入手机号" :error="phoneError" />

    <div>
      <span class="block text-[13px] text-ink-soft mb-1.5">验证码</span>
      <div class="flex gap-2">
        <div class="flex-1">
          <Input v-model="code" placeholder="请输入验证码" :error="codeError" />
        </div>
        <Button variant="outline" :disabled="countdown > 0" @click="send">
          {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
        </Button>
      </div>
    </div>

    <div v-if="devCode" class="text-[12px] text-ink-muted">验证码已发送（联调环境验证码：{{ devCode }}）</div>
    <div v-if="formError" class="text-[12px] text-error">{{ formError }}</div>
    <Button block :loading="loading" @click="submit">登 录</Button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Input from '../ui/Input.vue'
import Button from '../ui/Button.vue'
import { useAuthStore } from '../../stores/auth'
import { sendSmsCode } from '../../services/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const phone = ref('')
const code = ref('')
const devCode = ref('')
const countdown = ref(0)
const loading = ref(false)
const phoneError = ref('')
const codeError = ref('')
const formError = ref('')
let timer: number | undefined

async function send() {
  if (!/^1\d{10}$/.test(phone.value)) {
    phoneError.value = '请输入正确的手机号'
    return
  }
  phoneError.value = ''
  try {
    const res = await sendSmsCode(phone.value)
    devCode.value = res.devCode ?? ''
    countdown.value = 60
    timer = window.setInterval(() => {
      countdown.value--
      if (countdown.value <= 0 && timer) clearInterval(timer)
    }, 1000)
  } catch (e) {
    phoneError.value = (e as Error).message
  }
}

async function submit() {
  phoneError.value = phone.value ? '' : '请输入手机号'
  codeError.value = code.value ? '' : '请输入验证码'
  if (!phone.value || !code.value) return

  loading.value = true
  formError.value = ''
  try {
    await auth.loginBySms(phone.value, code.value)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : auth.role === 'admin' ? '/admin' : '/schedule'
    router.push(redirect)
  } catch (e) {
    formError.value = (e as Error).message
  } finally {
    loading.value = false
  }
}
</script>
