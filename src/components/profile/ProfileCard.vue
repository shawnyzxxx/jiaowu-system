<template>
  <Card padding="lg">
    <div class="flex items-start gap-4">
      <Avatar :name="p?.name ?? ''" :color="p?.avatarColor ?? '#2563eb'" size="lg" />
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2">
          <span class="text-[18px] font-semibold">{{ p?.name }}</span>
          <Badge :color="roleColor">{{ roleLabel }}</Badge>
        </div>
        <div class="text-[13px] text-ink-muted mt-0.5">{{ p?.id }}</div>
      </div>
      <Button variant="outline" @click="$emit('edit')">编辑资料</Button>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 mt-6">
      <div v-for="f in fields" :key="f.label" class="flex justify-between border-b border-line pb-2">
        <span class="text-[13px] text-ink-muted">{{ f.label }}</span>
        <span class="text-[13px] font-medium">{{ f.value }}</span>
      </div>
    </div>
  </Card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Card from '../ui/Card.vue'
import Badge from '../ui/Badge.vue'
import Button from '../ui/Button.vue'
import Avatar from '../ui/Avatar.vue'
import { useProfileStore } from '../../stores/profile'

const profile = useProfileStore()
const p = computed(() => profile.profile)
defineEmits<{ (e: 'edit'): void }>()

const roleLabel = computed(() => ({ student: '学生', teacher: '教师', admin: '管理员' })[p.value?.role ?? 'student'])
const roleColors = { student: 'blue', teacher: 'green', admin: 'gray' } as const
const roleColor = computed(() => roleColors[p.value?.role ?? 'student'])

const fields = computed(() => {
  const u = p.value
  if (!u) return []
  const base = [
    { label: '账号', value: u.id },
    { label: '学院', value: u.college },
    { label: '手机号', value: u.phone },
    { label: '邮箱', value: u.email },
  ]
  if (u.role === 'student') {
    base.push(
      { label: '专业', value: u.major ?? '-' },
      { label: '班级', value: u.className ?? '-' },
      { label: '入学年份', value: String(u.admissionYear ?? '-') },
    )
  } else if (u.role === 'teacher') {
    base.push({ label: '职称', value: u.title ?? '-' })
  }
  return base
})
</script>
