<template>
  <div class="space-y-4">
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard label="学生" :value="studentCount" />
      <StatCard label="教师" :value="teacherCount" />
      <StatCard label="课程" :value="courseCount" />
      <StatCard label="本学期开课" :value="scheduleCount" />
    </div>
    <NotificationManager />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import StatCard from '../ui/StatCard.vue'
import NotificationManager from './NotificationManager.vue'
import { users } from '../../mock/users'
import { courses } from '../../mock/courses'
import { schedule } from '../../mock/schedule'

const studentCount = computed(() => users.filter(u => u.role === 'student').length)
const teacherCount = computed(() => users.filter(u => u.role === 'teacher').length)
const courseCount = computed(() => courses.length)
const scheduleCount = computed(() => schedule.length)
</script>
