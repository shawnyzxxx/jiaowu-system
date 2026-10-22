<template>
  <AppShell>
    <div class="flex items-center justify-between mb-4 flex-wrap gap-3">
      <PageHeader :title="subtitle" :description="auth.role === 'admin' ? '查看全校各班级开课安排' : undefined" class="!mb-0" />
      <div class="flex items-center gap-2">
        <Select v-model="week" :options="weekOptions" class="w-[110px]" />
        <SemesterSwitcher />
      </div>
    </div>
    <ScheduleGrid :entries="filteredEntries" :show-class="auth.role === 'teacher'" />
  </AppShell>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import AppShell from '../components/layout/AppShell.vue'
import PageHeader from '../components/ui/PageHeader.vue'
import Select from '../components/ui/Select.vue'
import ScheduleGrid from '../components/schedule/ScheduleGrid.vue'
import SemesterSwitcher from '../components/schedule/SemesterSwitcher.vue'
import { weekInRange } from '../lib/schedule'
import { useScheduleStore } from '../stores/schedule'
import { useAuthStore } from '../stores/auth'
import { useSemesterStore } from '../stores/semester'

const schedule = useScheduleStore()
const auth = useAuthStore()
const semester = useSemesterStore()

const week = ref('0')
const weekOptions = [
  { value: '0', label: '全部周次' },
  ...Array.from({ length: 16 }, (_, i) => ({ value: String(i + 1), label: `第${i + 1}周` })),
]

const subtitle = computed(
  () => ({ student: '我的课表', teacher: '授课课表', admin: '全校开课一览' })[auth.role ?? 'student'],
)

const filteredEntries = computed(() =>
  week.value === '0' ? schedule.entries : schedule.entries.filter(e => weekInRange(e.weeks, Number(week.value))),
)

onMounted(async () => {
  if (!semester.current) await semester.init()
  await schedule.load(semester.current?.id)
})
</script>
