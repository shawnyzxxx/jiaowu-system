<template>
  <AppShell>
    <div class="flex items-center justify-between mb-4">
      <div class="text-[13px] text-ink-soft">{{ subtitle }}</div>
      <SemesterSwitcher />
    </div>
    <ScheduleGrid :entries="schedule.entries" :show-class="auth.role === 'teacher'" />
  </AppShell>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import AppShell from '../components/layout/AppShell.vue'
import ScheduleGrid from '../components/schedule/ScheduleGrid.vue'
import SemesterSwitcher from '../components/schedule/SemesterSwitcher.vue'
import { useScheduleStore } from '../stores/schedule'
import { useAuthStore } from '../stores/auth'
import { useSemesterStore } from '../stores/semester'

const schedule = useScheduleStore()
const auth = useAuthStore()
const semester = useSemesterStore()

const subtitle = computed(
  () => ({ student: '我的课表', teacher: '授课课表', admin: '全校开课一览' })[auth.role ?? 'student'],
)

onMounted(async () => {
  if (!semester.current) await semester.init()
  await schedule.load()
})
</script>
