<template>
  <div class="min-h-full flex items-center justify-center bg-surface p-6">
    <Card padding="lg" class="w-full max-w-sm">
      <template v-if="done">
        <div class="text-center py-2">
          <div class="text-[18px] font-semibold text-success">已确认</div>
          <p class="text-[13px] text-ink-soft mt-2">请回到电脑端页面，即将自动登录</p>
        </div>
      </template>

      <template v-else-if="auth.isAuthenticated">
        <div class="text-center">
          <h2 class="text-[18px] font-semibold">确认登录</h2>
          <p class="text-[13px] text-ink-soft mt-2">账号：{{ auth.user?.name }}（{{ auth.user?.id }}）</p>
          <Button block class="mt-4" :loading="loading" @click="confirmWith(auth.user!.id, auth.user!.role)">确认登录</Button>
        </div>
      </template>

      <template v-else>
        <h2 class="text-[18px] font-semibold text-center">扫码登录确认</h2>
        <p class="text-[13px] text-ink-soft text-center mt-1 mb-4">输入账号密码并确认</p>
        <div class="space-y-3">
          <Input v-model="account" label="学号 / 工号" placeholder="请输入学号或工号" />
          <Input v-model="password" label="密码" type="password" placeholder="请输入密码" />
          <div v-if="error" class="text-[12px] text-error">{{ error }}</div>
          <Button block :loading="loading" @click="confirmWithAccount">确认登录</Button>
        </div>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import Card from '../components/ui/Card.vue'
import Button from '../components/ui/Button.vue'
import Input from '../components/ui/Input.vue'
import { useAuthStore } from '../stores/auth'
import { login, qrConfirm } from '../services/auth'

const route = useRoute()
const auth = useAuthStore()

const account = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)
const done = ref(false)

const token = String(route.query.token ?? '')

async function confirmWith(userId: string, role: string) {
  loading.value = true
  error.value = ''
  try {
    await qrConfirm(token, userId, role)
    done.value = true
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

async function confirmWithAccount() {
  if (!account.value || !password.value) {
    error.value = '请输入账号和密码'
    return
  }
  loading.value = true
  error.value = ''
  try {
    const user = await login(account.value, password.value)
    await qrConfirm(token, user.id, user.role)
    done.value = true
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}
</script>
