<template>
  <div class="rounded-md px-2 py-1 mb-1 text-[12px] leading-tight" :style="{ backgroundColor: bg, color: fg }">
    <div class="font-medium truncate">{{ entry.course_name ?? entry.course_code }}</div>
    <div class="opacity-80 truncate">{{ secondary }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ScheduleRow } from '../../api/types'

const props = withDefaults(defineProps<{ entry: ScheduleRow; showClass?: boolean }>(), { showClass: false })

const secondary = computed(() =>
  props.showClass ? props.entry.class_name : `${props.entry.teacher_name ?? ''} · ${props.entry.location}`,
)
const color = computed(() => courseColor(props.entry.course_code))
const bg = computed(() => `${color.value}1a`)
const fg = computed(() => color.value)

function courseColor(id: string): string {
  const palette = ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6']
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997
  return palette[h % palette.length]
}
</script>
