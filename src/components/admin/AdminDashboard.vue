<template>
  <div class="space-y-4">
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard label="学生" :value="stats.students" />
      <StatCard label="教师" :value="stats.teachers" />
      <StatCard label="课程" :value="stats.courses" />
      <StatCard label="开课条目" :value="stats.schedule" />
    </div>
    <NotificationManager />
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive } from 'vue'
import StatCard from '../ui/StatCard.vue'
import NotificationManager from './NotificationManager.vue'
import { apiGet } from '../../api/client'

const stats = reactive({ students: 0, teachers: 0, courses: 0, schedule: 0 })

onMounted(async () => {
  try {
    Object.assign(stats, await apiGet('/api/stats'))
  } catch {
    /* ignore */
  }
})
</script>
