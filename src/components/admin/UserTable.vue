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
        <Button @click="openAdd">新增用户</Button>
      </div>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-[13px]">
        <thead>
          <tr class="text-left text-ink-soft border-b border-line">
            <th class="px-4 py-2.5 font-medium">用户</th>
            <th class="px-4 py-2.5 font-medium">账号</th>
            <th class="px-4 py-2.5 font-medium">学院</th>
            <th class="px-4 py-2.5 font-medium">状态</th>
            <th class="px-4 py-2.5 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in filtered" :key="u.id" class="border-b border-line last:border-0 hover:bg-surface">
            <td class="px-4 py-2.5">
              <div class="flex items-center gap-2">
                <Avatar :name="u.name" :color="u.avatarColor" size="sm" />
                <span>{{ u.name }}</span>
                <Badge :color="roleColor(u.role)">{{ roleLabel(u.role) }}</Badge>
              </div>
            </td>
            <td class="px-4 py-2.5 text-ink-muted">{{ u.id }}</td>
            <td class="px-4 py-2.5">{{ u.college }}</td>
            <td class="px-4 py-2.5">
              <Badge :color="u.status === 'active' ? 'green' : 'red'">{{ u.status === 'active' ? '正常' : '已停用' }}</Badge>
            </td>
            <td class="px-4 py-2.5">
              <button class="text-[12px] text-primary hover:underline" @click="toggle(u)">
                {{ u.status === 'active' ? '停用' : '启用' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      <EmptyState v-if="!filtered.length" title="无匹配用户" />
    </div>

    <Modal v-model="showAdd" title="新增用户">
      <div class="space-y-3">
        <Select
          v-model="form.role"
          :options="[
            { value: 'student', label: '学生' },
            { value: 'teacher', label: '教师' },
            { value: 'admin', label: '管理员' },
          ]"
        />
        <Input v-model="form.name" label="姓名" />
        <Input v-model="form.id" label="账号" />
        <Input v-model="form.college" label="学院" />
        <Input v-model="form.phone" label="手机号" />
      </div>
      <template #footer>
        <Button variant="ghost" @click="showAdd = false">取消</Button>
        <Button :loading="saving" @click="add">确定</Button>
      </template>
    </Modal>
  </Card>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import Card from '../ui/Card.vue'
import Tabs from '../ui/Tabs.vue'
import Button from '../ui/Button.vue'
import Modal from '../ui/Modal.vue'
import Input from '../ui/Input.vue'
import Select from '../ui/Select.vue'
import Badge from '../ui/Badge.vue'
import Avatar from '../ui/Avatar.vue'
import EmptyState from '../ui/EmptyState.vue'
import type { Role, User, UserStatus } from '../../types'
import { getUsers, addUser, setUserStatus } from '../../services/user'

const list = ref<User[]>([])
const role = ref<'' | Role>('')
const keyword = ref('')
const showAdd = ref(false)
const saving = ref(false)

const roleOptions = [
  { value: '', label: '全部' },
  { value: 'student', label: '学生' },
  { value: 'teacher', label: '教师' },
  { value: 'admin', label: '管理员' },
]

const form = reactive({ role: 'student' as Role, name: '', id: '', college: '', phone: '' })

const filtered = computed(() =>
  list.value.filter(
    u =>
      (!role.value || u.role === role.value) &&
      (!keyword.value || u.name.includes(keyword.value) || u.id.includes(keyword.value)),
  ),
)

const roleColors = { student: 'blue', teacher: 'green', admin: 'gray' } as const
function roleLabel(r: Role) {
  return { student: '学生', teacher: '教师', admin: '管理员' }[r]
}
function roleColor(r: Role) {
  return roleColors[r]
}

async function load() {
  list.value = await getUsers()
}
async function toggle(u: User) {
  const next: UserStatus = u.status === 'active' ? 'disabled' : 'active'
  await setUserStatus(u.id, next)
  await load()
}
function openAdd() {
  form.role = 'student'
  form.name = ''
  form.id = ''
  form.college = ''
  form.phone = ''
  showAdd.value = true
}
async function add() {
  if (!form.name || !form.id) return
  saving.value = true
  try {
    await addUser({
      id: form.id,
      role: form.role,
      name: form.name,
      college: form.college,
      phone: form.phone,
      email: `${form.id}@example.edu.cn`,
      password: '123456',
      avatarColor: '#2563eb',
    })
    showAdd.value = false
    await load()
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>
