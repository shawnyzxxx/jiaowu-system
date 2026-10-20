<template>
  <div class="bg-white rounded-lg border border-line shadow-subtle p-3">
    <div class="text-[12px] text-ink-muted mb-2">演示账号（点击自动填充）</div>
    <div class="flex gap-2">
      <button
        v-for="a in accounts"
        :key="a.label"
        class="flex-1 h-9 rounded-md border border-line text-[13px] hover:bg-surface transition-colors"
        @click="$emit('fill', a.id, a.password)"
      >
        {{ a.label }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { demoAccounts } from '../../mock/users'

const accounts = [
  { label: '学生', ...demoAccounts.student },
  { label: '教师', ...demoAccounts.teacher },
  { label: '管理员', ...demoAccounts.admin },
]
defineEmits<{ (e: 'fill', id: string, password: string): void }>()
</script>
