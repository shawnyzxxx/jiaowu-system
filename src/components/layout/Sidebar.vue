<template>
  <aside class="w-56 shrink-0 flex flex-col bg-navy">
    <div class="h-14 flex items-center gap-2 px-5 border-b border-white/10 shrink-0">
      <div class="w-7 h-7 rounded-md bg-primary text-white flex items-center justify-center text-sm font-semibold">智</div>
      <span class="font-semibold text-[15px] text-white">智慧教务</span>
    </div>

    <nav class="flex-1 py-3 px-3 space-y-1 overflow-y-auto">
      <RouterLink
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        class="flex items-center px-3 h-9 rounded-md text-[14px] text-white/60 hover:bg-white/5 hover:text-white transition-colors"
        active-class="!bg-white/10 !text-white font-medium"
      >
        {{ item.label }}
      </RouterLink>
    </nav>

    <div class="p-3 border-t border-white/10 shrink-0">
      <div class="flex items-center gap-2.5 px-1 py-1">
        <Avatar :name="auth.user?.name ?? ''" :color="auth.user?.avatarColor ?? '#2563eb'" />
        <div class="min-w-0 flex-1">
          <div class="text-[13px] font-medium truncate text-white">{{ auth.user?.name }}</div>
          <div class="text-[11px] text-white/50">{{ roleLabel }}</div>
        </div>
      </div>
      <button
        class="mt-2 w-full h-8 text-[13px] text-white/60 hover:text-white rounded-md hover:bg-white/5 transition-colors"
        @click="onLogout"
      >
        退出登录
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import Avatar from '../ui/Avatar.vue'

const auth = useAuthStore()
const router = useRouter()

const navByRole: Record<string, { to: string; label: string }[]> = {
  student: [
    { to: '/schedule', label: '课表' },
    { to: '/grades', label: '成绩' },
    { to: '/profile', label: '个人信息' },
  ],
  teacher: [
    { to: '/schedule', label: '授课课表' },
    { to: '/grades', label: '成绩录入' },
    { to: '/profile', label: '个人信息' },
  ],
  admin: [
    { to: '/admin', label: '概览' },
    { to: '/admin/users', label: '用户管理' },
    { to: '/admin/semesters', label: '学期管理' },
    { to: '/profile', label: '个人信息' },
  ],
}

const items = computed(() => navByRole[auth.role ?? 'student'] ?? [])
const roleLabel = computed(() => ({ student: '学生', teacher: '教师', admin: '管理员' })[auth.role ?? 'student'])

function onLogout() {
  auth.logout()
  router.push('/login')
}
</script>
