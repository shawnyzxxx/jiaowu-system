<template>
  <Card padding="none">
    <div class="flex items-center justify-between px-4 py-3 border-b border-line gap-3 flex-wrap">
      <Tabs v-model="role" :options="roleOptions" />
      <input
        v-model="keyword"
        placeholder="搜索姓名/账号"
        class="h-9 px-3 rounded-md border border-line text-[13px] outline-none focus:border-primary w-48"
      />
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-[13px]">
        <thead>
          <tr class="text-left text-ink-soft border-b border-line">
            <th class="px-4 py-2.5 font-medium">用户</th>
            <th class="px-4 py-2.5 font-medium">账号</th>
            <th class="px-4 py-2.5 font-medium">学院</th>
            <th class="px-4 py-2.5 font-medium">专业/职称</th>
            <th class="px-4 py-2.5 font-medium">状态</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in filtered" :key="u.id" class="border-b border-line last:border-0 hover:bg-surface">
            <td class="px-4 py-2.5">
              <div class="flex items-center gap-2">
                <Avatar :name="u.name" :color="colorOf(u.id)" size="sm" />
                <span>{{ u.name }}</span>
                <Badge :color="u.role === 'student' ? 'blue' : u.role === 'teacher' ? 'green' : 'gray'">{{ roleLabel(u.role) }}</Badge>
              </div>
            </td>
            <td class="px-4 py-2.5 text-ink-muted">{{ u.id }}</td>
            <td class="px-4 py-2.5">{{ u.college }}</td>
            <td class="px-4 py-2.5 text-ink-soft">{{ u.subtitle || '-' }}</td>
            <td class="px-4 py-2.5">
              <Badge :color="u.status === '在读' || u.status === '在职' ? 'green' : 'red'">{{ u.status }}</Badge>
            </td>
          </tr>
        </tbody>
      </table>
      <EmptyState v-if="!filtered.length" title="无匹配用户" />
    </div>
  </Card>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import Card from '../ui/Card.vue'
import Tabs from '../ui/Tabs.vue'
import Badge from '../ui/Badge.vue'
import Avatar from '../ui/Avatar.vue'
import EmptyState from '../ui/EmptyState.vue'
import type { StudentRow, TeacherRow } from '../../api/types'
import { getStudents, getTeachers } from '../../services/user'

interface DisplayUser {
  id: string
  name: string
  role: 'student' | 'teacher'
  college: string
  subtitle: string
  status: string
}

const students = ref<StudentRow[]>([])
const teachers = ref<TeacherRow[]>([])
const role = ref<'all' | 'student' | 'teacher'>('all')
const keyword = ref('')

const roleOptions = [
  { value: 'all', label: '全部' },
  { value: 'student', label: '学生' },
  { value: 'teacher', label: '教师' },
]

const list = computed<DisplayUser[]>(() => [
  ...students.value.map(s => ({
    id: s.student_id,
    name: s.name,
    role: 'student' as const,
    college: s.college ?? '-',
    subtitle: [s.major, s.class_name].filter(Boolean).join(' · '),
    status: s.status ?? '在读',
  })),
  ...teachers.value.map(t => ({
    id: t.teacher_id,
    name: t.name,
    role: 'teacher' as const,
    college: t.department ?? '-',
    subtitle: t.title ?? '',
    status: '在职',
  })),
])

const filtered = computed(() =>
  list.value.filter(
    u =>
      (role.value === 'all' || u.role === role.value) &&
      (!keyword.value || u.name.includes(keyword.value) || u.id.includes(keyword.value)),
  ),
)

function roleLabel(r: 'student' | 'teacher') {
  return { student: '学生', teacher: '教师' }[r]
}
function colorOf(id: string) {
  const palette = ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6']
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997
  return palette[h % palette.length]
}

onMounted(async () => {
  try {
    const [s, t] = await Promise.all([getStudents(), getTeachers()])
    students.value = s
    teachers.value = t
  } catch {
    students.value = []
    teachers.value = []
  }
})
</script>
