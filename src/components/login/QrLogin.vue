<template>
  <div class="flex flex-col items-center py-2">
    <div class="relative">
      <img v-if="qrDataUrl" :src="qrDataUrl" alt="扫码登录" class="w-[180px] h-[180px] rounded-lg border border-line" />
      <div v-else class="w-[180px] h-[180px] rounded-lg border border-line bg-surface flex items-center justify-center text-[13px] text-ink-muted">
        生成中…
      </div>
      <div v-if="status === 'expired'" class="absolute inset-0 flex items-center justify-center bg-white/90 rounded-lg">
        <button class="text-primary text-[13px]" @click="createQr">二维码已失效，点击刷新</button>
      </div>
    </div>
    <p class="text-[13px] text-ink-soft mt-3">{{ statusText }}</p>
    <a v-if="confirmUrl" :href="confirmUrl" target="_blank" class="text-[12px] text-primary hover:underline mt-1">在浏览器中打开确认页</a>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import QRCode from 'qrcode'
import { qrCreate, qrStatus } from '../../services/auth'
import { useAuthStore } from '../../stores/auth'

const auth = useAuthStore()
const router = useRouter()

const qrDataUrl = ref('')
const confirmUrl = ref('')
const status = ref<'pending' | 'confirmed' | 'expired'>('pending')
const statusText = ref('请使用手机扫码登录')
let token = ''
let timer: number | undefined

async function createQr() {
  try {
    const res = await qrCreate()
    token = res.token
    confirmUrl.value = `${location.origin}/confirm?token=${token}`
    qrDataUrl.value = await QRCode.toDataURL(confirmUrl.value, { width: 200, margin: 1 })
    status.value = 'pending'
    statusText.value = '请使用手机扫码，并在确认页点击确认'
    startPolling()
  } catch {
    statusText.value = '二维码生成失败，请重试'
  }
}

function startPolling() {
  if (timer) clearInterval(timer)
  timer = window.setInterval(async () => {
    try {
      const res = await qrStatus(token)
      if (res.status === 'confirmed' && res.user) {
        stop()
        status.value = 'confirmed'
        auth.setUser(res.user)
        router.push(auth.role === 'admin' ? '/admin' : '/schedule')
      } else if (res.status === 'expired') {
        stop()
        status.value = 'expired'
        statusText.value = '二维码已失效'
      }
    } catch {
      /* ignore transient */
    }
  }, 2000)
}

function stop() {
  if (timer) clearInterval(timer)
}

createQr()
onBeforeUnmount(stop)
</script>
