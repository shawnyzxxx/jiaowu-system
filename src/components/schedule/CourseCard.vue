<template>
  <div class="rounded-md px-2 py-1 mb-1 text-[12px] leading-tight" :style="{ backgroundColor: bg, color: fg }">
    <div class="font-medium truncate">{{ course?.name ?? entry.courseId }}</div>
    <div class="opacity-80 truncate">{{ secondary }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ScheduleEntry } from '../../types'
import { courses } from '../../mock/courses'
import { users } from '../../mock/users'

const props = withDefaults(defineProps<{ entry: ScheduleEntry; showClass?: boolean }>(), { showClass: false })

const course = computed(() => courses.find(c => c.id === props.entry.courseId))
const teacher = computed(() => users.find(u => u.id === props.entry.teacherId))
const secondary = computed(() =>
  props.showClass ? props.entry.classIds.join('、') : `${teacher.value?.name ?? ''} · ${props.entry.location}`,
)
const color = computed(() => courseColor(props.entry.courseId))
const bg = computed(() => `${color.value}1a`)
const fg = computed(() => color.value)

function courseColor(id: string): string {
  const palette = ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6']
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997
  return palette[h % palette.length]
}
</script>
