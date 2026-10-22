<template>
  <div class="space-y-4">
    <Input v-model="account" label="学号 / 工号" placeholder="请输入学号或工号" :error="accountError" />
    <Input v-model="password" label="密码" type="password" placeholder="请输入密码" :error="passwordError" />

    <div>
      <div class="flex items-center justify-between mb-1.5">
        <span class="text-[13px] text-ink-soft">{{ captchaMode === 'slider' ? '滑块验证' : '图形验证码' }}</span>
        <button class="text-[12px] text-primary hover:underline" @click="toggleCaptcha">
          {{ captchaMode === 'slider' ? '切换为图形验证码' : '切换为滑块验证码' }}
        </button>
      </div>
      <SliderCaptcha v-if="captchaMode === 'slider'" :key="captchaKey" @success="sliderOk = true" />
      <ImageCaptcha v-else :key="captchaKey" @success="imageOk = true" />
    </div>

    <div>
      <div class="flex items-center justify-between mb-1.5">
        <span class="text-[13px] text-ink-soft">人机验证</span>
      </div>
      <TurnstileWidget :sitekey="TURNSTILE_SITE_KEY" @success="turnstileOk = true" @expired="turnstileOk = false" />
    </div>

    <div v-if="formError" class="text-[12px] text-error">{{ formError }}</div>

    <Button block :loading="loading" @click="submit">登 录</Button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Input from '../ui/Input.vue'
import Button from '../ui/Button.vue'
import SliderCaptcha from './SliderCaptcha.vue'
import ImageCaptcha from './ImageCaptcha.vue'
import TurnstileWidget from './TurnstileWidget.vue'
import { useAuthStore } from '../../stores/auth'
import { TURNSTILE_SITE_KEY } from '../../config'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const account = ref('')
const password = ref('')
const captchaMode = ref<'slider' | 'image'>('slider')
const captchaKey = ref(0)
const sliderOk = ref(false)
const imageOk = ref(false)
const turnstileOk = ref(false)
const loading = ref(false)
const accountError = ref('')
const passwordError = ref('')
const formError = ref('')

function toggleCaptcha() {
  captchaMode.value = captchaMode.value === 'slider' ? 'image' : 'slider'
  sliderOk.value = false
  imageOk.value = false
  captchaKey.value++
}

function fill(id: string, pwd: string) {
  account.value = id
  password.value = pwd
  accountError.value = ''
  passwordError.value = ''
  formError.value = ''
}

async function submit() {
  accountError.value = account.value ? '' : '请输入学号或工号'
  passwordError.value = password.value ? '' : '请输入密码'
  if (!account.value || !password.value) return

  if (captchaMode.value === 'slider' && !sliderOk.value) {
    formError.value = '请先完成滑块验证'
    return
  }
  if (captchaMode.value === 'image' && !imageOk.value) {
    formError.value = '请先完成图形验证码'
    return
  }
  if (!turnstileOk.value) {
    formError.value = '请先完成人机验证'
    return
  }

  loading.value = true
  formError.value = ''
  try {
    await auth.login(account.value, password.value)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : auth.role === 'admin' ? '/admin' : '/schedule'
    router.push(redirect)
  } catch (e) {
    formError.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

defineExpose({ fill })
</script>
