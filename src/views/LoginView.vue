<template>
  <div class="min-h-full flex">
    <div class="hidden lg:flex flex-1 items-center justify-center bg-gradient-to-br from-primary-soft via-white to-surface p-12">
      <div class="max-w-md">
        <div class="flex items-center gap-2 mb-8">
          <div class="w-9 h-9 rounded-lg bg-primary text-white flex items-center justify-center font-semibold">智</div>
          <span class="text-[20px] font-semibold">智慧教务</span>
        </div>
        <h1 class="text-[32px] font-bold leading-tight">明德大学<br />智慧教务系统</h1>
        <p class="text-ink-soft mt-4 text-[15px] leading-relaxed">课表、成绩、学籍信息一站查询。多方式安全登录，服务每一位师生。</p>
      </div>
    </div>

    <div class="flex-1 flex items-center justify-center p-6 bg-white lg:bg-surface">
      <div class="w-full max-w-[420px]">
        <div class="lg:hidden flex items-center gap-2 mb-8">
          <div class="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-semibold">智</div>
          <span class="text-[18px] font-semibold">智慧教务</span>
        </div>

        <Card padding="lg">
          <h2 class="text-[20px] font-semibold mb-4">欢迎登录</h2>
          <Tabs v-model="method" :options="methodOptions" class="mb-5" />
          <LoginForm v-if="method === 'account'" ref="accountForm" />
          <QrLogin v-else-if="method === 'qr'" />
          <SmsLogin v-else />
        </Card>

        <DemoAccountPicker class="mt-4" @fill="onFill" />
        <p class="text-center text-[12px] text-ink-muted mt-6">演示环境，数据均为模拟数据</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'
import Card from '../components/ui/Card.vue'
import Tabs from '../components/ui/Tabs.vue'
import LoginForm from '../components/login/LoginForm.vue'
import QrLogin from '../components/login/QrLogin.vue'
import SmsLogin from '../components/login/SmsLogin.vue'
import DemoAccountPicker from '../components/login/DemoAccountPicker.vue'

const method = ref('account')
const methodOptions = [
  { value: 'account', label: '账号登录' },
  { value: 'qr', label: '扫码登录' },
  { value: 'sms', label: '短信登录' },
]
const accountForm = ref<{ fill: (id: string, pwd: string) => void }>()

async function onFill(id: string, pwd: string) {
  method.value = 'account'
  await nextTick()
  accountForm.value?.fill(id, pwd)
}
</script>
