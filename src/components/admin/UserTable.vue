<template>
  <Card padding="none">
    <div class="flex items-center justify-between px-4 py-3 border-b border-line gap-3 flex-wrap">
      <Tabs v-model="role" :options="roleOptions" />
      <div class="flex items-center gap-2">
        <input
          v-model="keyword"
          placeholder="搜索姓名/账号"
          class="h-9 px-3 rounded-md border border-line text-[13px] outline-none focus:border-primary w-44"
        />
        <Button @click="openCreate">新增用户</Button>
      </div>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-[13px]">
        <thead>
          <tr class="text-left text-ink-soft border-b border-line">
            <th class="px-4 py-2.5 font-medium">用户</th>
            <th class="px-4 py-2.5 font-medium">账号</th>
            <th class="px-4 py-2.5 font-medium">学院</th>
            <th class="px-4 py-2.5 font-medium">专业/职称</th>
            <th class="px-4 py-2.5 font-medium">手机</th>
            <th class="px-4 py-2.5 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in filtered" :key="u.id" class="border-b border-line last:border-0 hover:bg-surface">
            <td class="px-4 py-2.5">
              <div class="flex items-center gap-2">
                <Avatar :name="u.name" :color="colorOf(u.id)" size="sm" />
                <span>{{ u.name }}</span>
                <Badge :color="u.role === 'student' ? 'blue' : 'green'">{{ roleLabel(u.role) }}</Badge>
              </div>
            </td>
            <td class="px-4 py-2.5 text-ink-muted">{{ u.id }}</td>
            <td class="px-4 py-2.5">{{ u.college }}</td>
            <td class="px-4 py-2.5 text-ink-soft">{{ u.subtitle || '-' }}</td>
            <td class="px-4 py-2.5 text-ink-muted">{{ u.phone || '-' }}</td>
            <td class="px-4 py-2.5">
              <div class="flex items-center gap-3">
                <button class="text-[12px] text-primary hover:underline" @click="openEdit(u)">编辑</button>
                <button class="text-[12px] text-error hover:underline" @click="remove(u)">删除</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <EmptyState v-if="!filtered.length" title="无匹配用户" />
    </div>

    <Modal v-model="showModal" :title="editing ? '编辑用户' : '新增用户'">
      <div class="space-y-3">
        <template v-if="editing">
          <div class="text-[13px] text-ink-soft">账号：{{ form.id }}（{{ roleLabel(form.role) }}）</div>
        </template>
        <template v-else>
          <Select v-model="form.role" :options="formRoleOptions" />
          <Input v-model="form.id" label="学号 / 工号" placeholder="请输入账号" />
        </template>
        <Input v-model="form.name" label="姓名" />
        <Input v-model="form.college" :label="form.role === 'student' ? '学院' : '部门'" />
        <template v-if="form.role === 'student'">
          <Input v-model="form.major" label="专业" />
          <Input v-model="form.class_name" label="班级" />
          <Input v-model="form.enrollment_year" label="入学年份" />
        </template>
        <Input v-else v-model="form.title" label="职称" />
        <Input v-model="form.phone" label="手机号" />
        <Input v-model="form.email" label="邮箱" />
      </div>
      <template #footer>
        <Button variant="ghost" @click="showModal = false">取消</Button>
        <Button :loading="saving" @click="save">{{ editing ? '保存' : '创建' }}</Button>
      </template>
    </Modal>
  </Card>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import Card from '../ui/Card.vue'
import Tabs from '../ui/Tabs.vue'
import Badge from '../ui/Badge.vue'
import Avatar from '../ui/Avatar.vue'
import Button from '../ui/Button.vue'
import Modal from '../ui/Modal.vue'
import Input from '../ui/Input.vue'
import Select from '../ui/Select.vue'
import EmptyState from '../ui/EmptyState.vue'
import type { StudentRow, TeacherRow } from '../../api/types'
import { getStudents, getTeachers, createUser, updateUser, deleteUser } from '../../services/user'
import { useToastStore } from '../../stores/toast'

interface DisplayUser {
  id: string
  name: string
  role: 'student' | 'teacher'
  college: string
  subtitle: string
  phone: string
  email: string
  major: string
  class_name: string
  title: string
  enrollment_year: string
}

const students = ref<StudentRow[]>([])
const teachers = ref<TeacherRow[]>([])
const role = ref<'all' | 'student' | 'teacher'>('all')
const keyword = ref('')
const showModal = ref(false)
const editing = ref(false)
const saving = ref(false)
const toast = useToastStore()

const roleOptions = [
  { value: 'all', label: '全部' },
  { value: 'student', label: '学生' },
  { value: 'teacher', label: '教师' },
]
const formRoleOptions = [
  { value: 'student', label: '学生' },
  { value: 'teacher', label: '教师' },
]

const form = reactive({
  role: 'student' as 'student' | 'teacher',
  id: '',
  name: '',
  college: '',
  major: '',
  class_name: '',
  title: '',
  phone: '',
  email: '',
  enrollment_year: '',
})

const list = computed<DisplayUser[]>(() => [
  ...students.value.map(s => ({
    id: s.student_id,
    name: s.name,
    role: 'student' as const,
    college: s.college ?? '-',
    subtitle: [s.major, s.class_name].filter(Boolean).join(' · '),
    phone: s.phone ?? '',
    email: s.email ?? '',
    major: s.major ?? '',
    class_name: s.class_name ?? '',
    title: '',
    enrollment_year: s.enrollment_year != null ? String(s.enrollment_year) : '',
  })),
  ...teachers.value.map(t => ({
    id: t.teacher_id,
    name: t.name,
    role: 'teacher' as const,
    college: t.department ?? '-',
    subtitle: t.title ?? '',
    phone: t.phone ?? '',
    email: t.email ?? '',
    major: '',
    class_name: '',
    title: t.title ?? '',
    enrollment_year: '',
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

async function load() {
  try {
    const [s, t] = await Promise.all([getStudents(), getTeachers()])
    students.value = s
    teachers.value = t
  } catch {
    students.value = []
    teachers.value = []
  }
}

function openCreate() {
  editing.value = false
  Object.assign(form, { role: 'student', id: '', name: '', college: '', major: '', class_name: '', title: '', phone: '', email: '', enrollment_year: '' })
  showModal.value = true
}

function openEdit(u: DisplayUser) {
  editing.value = true
  Object.assign(form, { role: u.role, id: u.id, name: u.name, college: u.college === '-' ? '' : u.college, major: u.major, class_name: u.class_name, title: u.title, phone: u.phone, email: u.email, enrollment_year: u.enrollment_year })
  showModal.value = true
}

async function save() {
  if (!form.name || !form.id) return
  saving.value = true
  try {
    const payload = {
      role: form.role,
      id: form.id,
      name: form.name,
      college: form.college,
      major: form.major,
      class_name: form.class_name,
      title: form.title,
      phone: form.phone,
      email: form.email,
      enrollment_year: form.enrollment_year,
    }
    if (editing.value) await updateUser(payload)
    else await createUser(payload)
    toast.push('success', editing.value ? '已保存' : '已创建')
    showModal.value = false
    await load()
  } catch (e) {
    toast.push('error', (e as Error).message)
  } finally {
    saving.value = false
  }
}

async function remove(u: DisplayUser) {
  if (!window.confirm(`确定删除 ${u.name}（${u.id}）吗？其成绩也会一并删除。`)) return
  try {
    await deleteUser(u.role, u.id)
    toast.push('success', '已删除')
    await load()
  } catch (e) {
    toast.push('error', (e as Error).message)
  }
}

onMounted(load)
</script>
