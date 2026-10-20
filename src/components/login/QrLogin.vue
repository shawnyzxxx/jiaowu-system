<template>
  <div class="flex flex-col items-center py-2">
    <div class="relative">
      <div class="grid grid-cols-8 gap-0.5 p-2 bg-white border border-line rounded-lg" style="width: 168px; height: 168px">
        <div v-for="(cell, i) in cells" :key="i" class="rounded-[1px]" :class="cell ? 'bg-ink' : 'bg-transparent'" />
      </div>
      <div v-if="expired" class="absolute inset-0 flex items-center justify-center bg-white/90 rounded-lg">
        <button class="text-primary text-[13px]" @click="refresh">二维码已失效<br />点击刷新</button>
      </div>
    </div>
    <p class="text-[13px] text-ink-soft mt-3">使用微信 / 企业微信扫一扫登录</p>
    <Button class="mt-4" variant="outline" @click="mockScan">模拟扫码成功</Button>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import Button from '../ui/Button.vue'
import { useAuthStore } from '../../stores/auth'

const auth = useAuthStore()
const router = useRouter()

const expired = ref(false)
const cells = ref<boolean[]>([])
let timer: number | undefined

function gen() {
  cells.value = Array.from({ length: 64 }, () => Math.random() > 0.5)
}
function resetTimer() {
  if (timer) clearTimeout(timer)
  timer = window.setTimeout(() => {
    expired.value = true
  }, 60000)
}
function refresh() {
  gen()
  expired.value = false
  resetTimer()
}
async function mockScan() {
  await auth.loginByQr('student')
  router.push('/schedule')
}

gen()
resetTimer()
onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>
