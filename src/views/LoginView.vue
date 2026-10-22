<template>
  <div class="min-h-full flex">
    <div
      class="hidden lg:flex flex-1 flex-col justify-between p-12 text-white relative overflow-hidden"
      style="background: linear-gradient(150deg, #0c1a2c 0%, #132941 45%, #1b3a5f 100%)"
    >
      <!-- 细网格纹理 -->
      <div
        class="absolute inset-0 opacity-[0.06]"
        style="background-image: linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px); background-size: 40px 40px;"
      />

      <div class="relative flex items-center gap-2">
        <div class="w-9 h-9 rounded-lg bg-primary text-white flex items-center justify-center font-semibold">智</div>
        <span class="text-[20px] font-semibold">智慧教务</span>
      </div>

      <div class="relative max-w-lg">
        <h1 class="text-[36px] font-bold leading-tight">明德大学<br />智慧教务系统</h1>
        <p class="text-white/70 mt-4 text-[15px] leading-relaxed max-w-md">
          课表、成绩、学籍信息一站查询。多方式安全登录，服务每一位师生。
        </p>
        <!-- 校园建筑线条插画 -->
        <svg viewBox="0 0 480 300" class="w-full max-w-md mt-8 text-white">
          <circle cx="70" cy="46" r="28" fill="none" stroke="currentColor" stroke-opacity="0.14" />
          <circle cx="410" cy="120" r="14" fill="none" stroke="currentColor" stroke-opacity="0.12" />
          <line x1="30" y1="210" x2="450" y2="210" stroke="currentColor" stroke-opacity="0.16" />
          <!-- 侧楼 -->
          <rect x="64" y="150" width="56" height="60" fill="none" stroke="currentColor" stroke-opacity="0.32" />
          <line x1="92" y1="150" x2="92" y2="210" stroke="currentColor" stroke-opacity="0.2" />
          <rect x="360" y="150" width="56" height="60" fill="none" stroke="currentColor" stroke-opacity="0.32" />
          <line x1="388" y1="150" x2="388" y2="210" stroke="currentColor" stroke-opacity="0.2" />
          <!-- 主楼山墙 -->
          <path d="M 150 210 L 240 118 L 330 210 Z" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.2" />
          <!-- 主楼柱廊 -->
          <line x1="168" y1="210" x2="168" y2="262" stroke="currentColor" stroke-opacity="0.5" />
          <line x1="240" y1="140" x2="240" y2="262" stroke="currentColor" stroke-opacity="0.5" />
          <line x1="312" y1="210" x2="312" y2="262" stroke="currentColor" stroke-opacity="0.5" />
          <!-- 门楣与台阶 -->
          <rect x="140" y="262" width="200" height="4" fill="currentColor" fill-opacity="0.5" />
          <rect x="158" y="266" width="164" height="4" fill="currentColor" fill-opacity="0.3" />
          <line x1="30" y1="278" x2="450" y2="278" stroke="currentColor" stroke-opacity="0.24" />
        </svg>
      </div>

      <div class="relative text-white/40 text-[12px]">学术 · 严谨 · 高效</div>
    </div>

    <div class="flex-1 flex items-center justify-center p-6 bg-white lg:bg-surface">
      <div class="w-full max-w-[420px]">
        <div class="lg:hidden flex items-center gap-2 mb-8">
          <div class="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-semibold">智</div>
          <span class="text-[18px] font-semibold">智慧教务</span>
        </div>

        <Card padding="lg">
          <h2 class="text-[20px] font-semibold mb-1">欢迎登录</h2>
          <p class="text-[13px] text-ink-muted mb-4">明德大学智慧教务系统</p>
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
