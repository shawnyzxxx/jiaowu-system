<template>
  <div class="min-h-full flex items-center justify-center bg-surface p-6">
    <Card padding="lg" class="w-full max-w-sm text-center">
      <template v-if="auth.isAuthenticated">
        <h2 class="text-[18px] font-semibold">确认登录</h2>
        <p class="text-[13px] text-ink-soft mt-2">账号：{{ auth.user?.name }}（{{ auth.user?.id }}）</p>
        <Button block class="mt-4" :loading="loading" @click="confirm">确认登录</Button>
        <p v-if="done" class="text-[13px] text-success mt-3">已确认，请回到原页面</p>
      </template>
      <template v-else>
        <h2 class="text-[18px] font-semibold">扫码登录确认</h2>
        <p class="text-[13px] text-ink-soft mt-2">请先登录后再确认</p>
        <RouterLink :to="{ name: 'login', query: { redirect: `/confirm?token=${String(route.query.token ?? '')}` } }">
          <Button block class="mt-4">去登录</Button>
        </RouterLink>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import Card from '../components/ui/Card.vue'
import Button from '../components/ui/Button.vue'
import { useAuthStore } from '../stores/auth'
import { qrConfirm } from '../services/auth'

const route = useRoute()
const auth = useAuthStore()
const loading = ref(false)
const done = ref(false)

async function confirm() {
  if (!auth.user) return
  loading.value = true
  try {
    await qrConfirm(String(route.query.token ?? ''), auth.user.id, auth.user.role)
    done.value = true
  } finally {
    loading.value = false
  }
}
</script>
